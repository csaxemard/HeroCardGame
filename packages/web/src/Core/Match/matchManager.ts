import type { SuccessResultsStandard } from "@/types/globalApp";
import { CardInstance } from "./cardInstance";
import type { HalfBoardZonesConfig, MatchPhase, MatchPhaseData_duel, PlayerData, Players, ZonesNames } from "@/types/match";
import { cards } from "../CardGameElements/allCards";
import { addMatchLog } from "@/Components/Match/Match";



// Constants

const ERROR_MSGS = {
    wrongDeckCardsNb: "Le deck doit contenir entre 30 et 40 cartes",
    wrongExDeckCardsNb: "Le deck doit contenir entre 3 et 12 cartes\n(héros = 3, dark-héros ≤ 3, multi-héros ≤ 3, demi-héros ≤ 3)",
    tooManyDuplicatesInDeck: "Le deck ne peut pas contenir plus de 3 exemplaires d'une même carte",
    nonExistentCard: "L'un des decks contient une carte inexistante",
    wrongHeroesNb: "L'extra deck doit contenir 3 héros",
    tooManyDarkHeroes: "Il ne peut pas y avoir plus de 3 dark-héros dans l'extra deck",
    tooManyMultiHeroes: "Il ne peut pas y avoir plus de 3 multi-héros dans l'extra deck",
    tooManyHalfHeroes: "Il ne peut pas y avoir plus de 3 half-héros dans l'extra deck",

    emptyDeckOrExDeck: "Le deck ou extraDeck ne peut pas être vide",
    wrongInitGameCall: "La méthode initMatch de MatchManager ne peut être appelée que si matchPhase est 'init'",
}

const VALID_DECK_DETAILS = {
    deck: {
        minCards: 30,
        maxCards: 40,
        maxDuplicates: 3,
    },
    exDeck: {
        minCards: 3,
        maxCards: 12,
        correctNbHeroes: 3,
        maxDarkHeroes: 3,
        maxMultiHeroes: 3,
        maxHalfHeroes: 3,
    }
}



interface Options {
    debug?: boolean,
    bypassValidatePlayersData?: boolean,
    bypassDecideFirstPlayer?: boolean,
    logAllEmits?: boolean,
}



/**
 * #### Usage
 * ```tsx
 * const matchManager = new MatchManager(testPlayersData.player, testPlayersData.opponent);
 * ```
 * #### Properties
 * - _playersData
 * - _matchPhase
 * - _firstPlayerDecider
 * - _firstPlayer
 * - _currentPlayer
 * - _turnNb
 * - _turnPhase
 * - _boardComposition
 * #### Methods
 * - initGame()
 */
class MatchManager {
    // Observer system

    private _listeners = new Set<() => void>();
    private _observedVersion = 0;

    getObservedVersion() { return this._observedVersion }

    subscribe = (callback: () => void) => {
        // Note : On est obligé d'utiliser une fonction flêchée, sinon le mot-clé this ne fonctionne pas quand on passe matchManager.subscribe à useSyncExternalStore dans Match.tsx
        this._listeners.add(callback);
        return () => this._listeners.delete(callback);
    };

    private emit() {
        this._observedVersion++;
        this._listeners.forEach(listener => listener());
    }
    // Explications fonctionnement Observer system : (Voir Obsidian > React > Tutos et procédures > Observer system)
    /** */



    // Variables

    private _options: Options;
    private _playersData: Record<Players, PlayerData>;
    private _matchPhase: MatchPhase = { name: "init" }
    private _boardComposition: Record<Players, HalfBoardZonesConfig>;
    /** - Une liste de référence qui indique où est chaque cardInstance sur le plateau.
     * Doit être modifiée à chaque fois que matchManager.boardComposition est modifié */
    private _cardInstancesLocations = new Map<string, { player: Players; zone: ZonesNames }>();

    // Variables unused yet
    // private _matchLog = [];
    // private _error: string | undefined = undefined;
    // private _history: GameState[] = [];
    // private _historyIndex = 0;
    // /** - Contient toutes les données de gameplay qui changent au cours du match */
    // private _matchState: MatchState = { }
    // private _duelUuid: string;
    /** */



    // Public getters (accès externe pour lire certaines variables privées)

    public get playersData() { return this._playersData }
    public get matchPhase() { return this._matchPhase }
    public get boardComposition() { return this._boardComposition; }
    /** - Une liste de référence qui indique où est chaque cardInstance sur le plateau.
     * Doit être modifiée à chaque fois que matchManager.boardComposition est modifié */
    public get cardInstancesLocations() { return this._cardInstancesLocations; }

    // Setters emitting

    private set matchPhase_emits(value: MatchPhase) { this.emit(); this._matchPhase = value }



    constructor(p1Data: PlayerData, p2Data: PlayerData, options: Options = {}) {
        this._options = options;
        this._playersData = { p1: p1Data, p2: p2Data };

        this._boardComposition = {} as Record<Players, HalfBoardZonesConfig>
        for (const player of ["p1", "p2"] as Players[]) {
            this._boardComposition[player] = {
                hero: { readableName: "Héros", content: [] },
                swordL: { readableName: "Épée", content: [] },
                swordR: { readableName: "Épée", content: [] },
                shield: { readableName: "Bouclier", content: [] },
                archerL: { readableName: "Archer", content: [] },
                archerR: { readableName: "Archer", content: [] },
                field: { readableName: "Terrain", content: [] },
                deck: { readableName: "Deck", content: [] },
                exDeck: { readableName: "Extra Deck", content: [] },
                gy: { readableName: "Cimetière", content: [] },
                exGy: { readableName: "Extra Cimetière", content: [] },
                ban: { readableName: "Bannie", content: [] },
                hand: { readableName: "Main", content: [] }
            }
        }
    }



    // ## Methods for devtools and debugging

    debug_enableDebugOptions = () => {
        const windowc = (window as any)

        windowc.boardComposition = this.boardComposition;

        windowc.d_flipZoneCards = (player: Players, zone: ZonesNames) => {
            if (!["duel", "end"].includes(this.matchPhase.name)) return;

            this.updateZone_mayEmit(player, zone, (prevCardInstances) => (
                prevCardInstances.map(cardinstance => {
                    cardinstance.isFaceDown = false
                    return cardinstance;
                })
            ))
        }

        windowc.d_moveCard = (sourceZonePlayer: Players, sourceZone: ZonesNames, targetZonePlayer: Players, targetZone: ZonesNames, cardInstanceToMove: CardInstance, indexInTargetZone?: number) => {
            if (!["duel", "end"].includes(this.matchPhase.name)) return;

            this.moveCardBetweenZones_emits(sourceZonePlayer, sourceZone, targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone)
        }

        windowc.d_moveRandomCardsFromZone = (numberToMove: number, sourceZonePlayer: Players, sourceZone: ZonesNames,) => {
            if (!["duel", "end"].includes(this.matchPhase.name)) return;

            const zonenames = ["hero", "swordL", "swordR", "shield", "archerL", "archerR", "field", "deck", "exDeck", "gy", "exGy", "ban", "hand"] as ZonesNames[]

            for (let i = 0; i < numberToMove; i++) {
                const targetZone = zonenames[Math.floor(Math.random() * zonenames.length)]

                this.moveCardBetweenZones_emits(sourceZonePlayer, sourceZone, sourceZonePlayer, targetZone, this.boardComposition[sourceZonePlayer][sourceZone].content[0])
            }
        }
    }



    // ## Methods for managing this class (and its systems)

    /**
     * - Pause quelques temps sans pauser l'exécution du code (boutons etc)
     * - Usage : `await this.wait(3)` 
     * - Si la fonction appelant doit attendre, rends-la async et retourne Promise<sonReturnTypeNormal>
     * - Les appels de la fonction appelante doivent aussi être async ou utiliser .then
     */
    private wait = (seconds: number) => new Promise(callbackResolve => setTimeout(callbackResolve, seconds * 1000));


    getCardInstanceByUuid = (uuid: string): CardInstance | undefined => {
        const loc = this._cardInstancesLocations.get(uuid);
        if (!loc) return undefined;
        return this._boardComposition[loc.player][loc.zone].content.find(ci => ci.uuid === uuid);
    };

    // Tests historique undo redo :

    // private commit(next: GameState) {
    //     this._history = this._history.slice(0, this._historyIndex + 1); // coupe le futur si on était revenu en arrière
    //     this._history.push(structuredClone(next));
    //     this._historyIndex++;
    //     this._gameState = next;
    //     this.emit();
    // }

    // undo() {
    //     if (this._historyIndex === 0) return;
    //     this._historyIndex--;
    //     this._gameState = structuredClone(this._history[this._historyIndex]);
    //     this.emit();
    // }

    // redo() {
    //     if (this._historyIndex >= this._history.length - 1) return;
    //     this._historyIndex++;
    //     this._gameState = structuredClone(this._history[this._historyIndex]);
    //     this.emit();
    // }
    /** */


    // ## Methods to edit match variables
    /** */

    // ### Board actions

    /**
     * - Change le contenu d'une zone de _boardComposition
     * 
     * #### Usage :
     * ```ts
     * this.updateZone("p2", "hand", previousCards => [...previousCards, newCardInstance]);   // Ajouter une carte à la zone
     * this.updateZone("p2", "hand", previousCards => previousCards.filter(cardInstance => cardInstance.uuid !== "uuidSpecifique"));   // Supprimer une carte de la zone
     * ```
     */
    updateZone_mayEmit = (
        player: Players,
        zone: ZonesNames,
        callbackUpdateZoneContent: (prevCardInstances: CardInstance[]) => CardInstance[],
        /** (default: true) */ shouldEmit: boolean = true
    ) => {
        const zoneToUpdate = this._boardComposition[player][zone];
        const newZoneContent = callbackUpdateZoneContent(zoneToUpdate.content)

        const newBoardComposition = {
            ...this._boardComposition,
            [player]: {
                ...this._boardComposition[player],
                [zone]: { ...zoneToUpdate, content: newZoneContent }
            }
        };

        // Update cardInstancesLocations
        for (const ci of zoneToUpdate.content) {
            const loc = this._cardInstancesLocations.get(ci.uuid);
            if (loc?.zone === zone && loc?.player === player) this._cardInstancesLocations.delete(ci.uuid);
        }
        for (const ci of newZoneContent) this._cardInstancesLocations.set(ci.uuid, { player, zone });


        this._boardComposition = newBoardComposition
        if (shouldEmit) this.emit();
    }

    removeCardFromZone_mayEmit = (
        zonePlayer: Players, zone: ZonesNames,
        /** Uuid de la CardInstance à enlever */ uuid: string,
        /** (default: true) */ shouldEmit: boolean = true
    ) => {
        // Validation
        const cardExists = this._boardComposition[zonePlayer][zone].content
            .some(cardInstance => cardInstance.uuid === uuid);
        if (!cardExists) {
            console.error("[matchManager/removeCardFromZone_mayEmit] Error: CardInstance doesn't exist in SourceZone\n");
            return;
        };

        this.updateZone_mayEmit(
            zonePlayer, zone,
            (prevCardInstances) => prevCardInstances.filter(ci => ci.uuid !== uuid),
            shouldEmit
        );
    }

    addCardToZone_mayEmit = (
        zonePlayer: Players,
        zone: ZonesNames,
        /** CardInstance à ajouter de la zone */ cardInstance: CardInstance,
        /** (default: 0) (number > 0 uniquement) L'index auquel insérer la carte dans l'array de la zone */ indexInZone: number = 0,
        /** (default: true) */ shouldEmit: boolean = true
    ) => {
        this.updateZone_mayEmit(
            zonePlayer, zone,
            (prevCardInstances) => {
                const newCardInstances = [...prevCardInstances];
                newCardInstances.splice(indexInZone, 0, cardInstance);
                return newCardInstances;
            },
            shouldEmit
        );
    }

    /** - Déplace une carte d'une zone à une autre */
    moveCardBetweenZones_emits = (
        sourceZonePlayer: Players,
        sourceZone: ZonesNames,
        targetZonePlayer: Players,
        targetZone: ZonesNames,
        cardInstanceToMove: CardInstance,
        /** (default 0) (number > 0 uniquement) L'index auquel insérer la carte dans l'array de la zone */ indexInTargetZone: number = 0
    ) => {
        const validate_moveCard = (): { success: true } | { success: false, error: string | any[] } => {
            if (sourceZonePlayer === targetZonePlayer && sourceZone === targetZone) {
                return { success: false, error: "[matchManager/moveCardBetweenZones_emits] Error: sourceZone and targetZone are the same\n" };
            }

            const cardExists = this._boardComposition[sourceZonePlayer][sourceZone].content
                .some(cardInstance => cardInstance.uuid === cardInstanceToMove.uuid);
            if (!cardExists) {
                return { success: false, error: ["[matchManager/moveCardBetweenZones_emits] Error: CardInstance doesn't exist in SourceZone\n", { cardInstanceToMove }] };
            };

            return { success: true }
        }

        // Validation
        const validationResults = validate_moveCard()
        if (!validationResults.success) {
            console.error(...validationResults.error);
            return;
        }

        this.removeCardFromZone_mayEmit(sourceZonePlayer, sourceZone, cardInstanceToMove.uuid, false);
        this.addCardToZone_mayEmit(targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone, false);

        this.emit()
        this._options.logAllEmits && console.log(`[MatchManager/moveCardBetweenZones_emits] Moved card from ${sourceZonePlayer}-${sourceZone} to ${targetZonePlayer}-${targetZone}`)
    }

    // ### MatchPhase actions

    // #### matchPhase init

    initMatch = (): void => {
        const validatePlayersData = (): SuccessResultsStandard => {
            if (this._options.bypassValidatePlayersData) return { success: true }   // devtool-on bypassValidatePlayersData

            let error: string | undefined;

            Object.entries(this._playersData).forEach(([player, playerData]) => {
                const deckExistsOk = !(playerData.deck.length == 0)
                const deckMinCardsOk = playerData.deck.length >= VALID_DECK_DETAILS.deck.minCards
                const deckMaxCardsOk = playerData.deck.length <= VALID_DECK_DETAILS.deck.maxCards
                const exDeckMinCardsOk = playerData.exDeck.length >= VALID_DECK_DETAILS.exDeck.minCards
                const exDeckMaxCardsOk = playerData.exDeck.length <= VALID_DECK_DETAILS.exDeck.maxCards

                const duplicatesCounts: Record<number, number> = {}
                for (const id of playerData.deck) duplicatesCounts[id] = (duplicatesCounts[id] ?? 0) + 1
                const deckMaxDuplicatesOk = Object.values(duplicatesCounts).some(count => count >= VALID_DECK_DETAILS.deck.maxDuplicates)

                const exCards = playerData.exDeck.map(id => cards[id])
                const allCardsExistOk = !exCards.some(card => !card)

                const correctNbHeroesOk = exCards.filter(c => c?.category === "hero").length == VALID_DECK_DETAILS.exDeck.correctNbHeroes
                const maxDarkHeroesOk = exCards.filter(c => c?.category === "darkHero").length <= VALID_DECK_DETAILS.exDeck.maxDarkHeroes
                const maxMultiHeroesOk = exCards.filter(c => c?.category === "multiHero").length <= VALID_DECK_DETAILS.exDeck.maxMultiHeroes
                const maxHalfHeroesOk = exCards.filter(c => c?.category === "halfHero").length <= VALID_DECK_DETAILS.exDeck.maxHalfHeroes

                if (!deckExistsOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.emptyDeckOrExDeck}`
                if (!(deckMinCardsOk || deckMaxCardsOk)) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongDeckCardsNb}`
                if (!(exDeckMinCardsOk || exDeckMaxCardsOk)) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongExDeckCardsNb}`
                if (!deckMaxDuplicatesOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDuplicatesInDeck}`
                if (!allCardsExistOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.nonExistentCard}`
                if (!correctNbHeroesOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongHeroesNb}`
                if (!maxDarkHeroesOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDarkHeroes}`
                if (!maxMultiHeroesOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyMultiHeroes}`
                if (!maxHalfHeroesOk) error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyHalfHeroes}`
            });

            if (error) return { success: false, error }
            return { success: true }
        }



        // Validations

        if (this._matchPhase.name != "init") { console.error(`Erreur [MatchManager]: ${ERROR_MSGS.wrongInitGameCall}`); return; }
        const result = validatePlayersData()
        if (!result.success) { console.error(result.error); return; }

        // Init match

        if (this._options.debug) this.debug_enableDebugOptions()

        if (this._options.bypassDecideFirstPlayer) {
            this.matchPhase_emits = { name: "decidingFirstPlayer", data: { step: "decided", firstPlayer: "p1" } }
            this.startDuel()
            return
        }

        this._decideFirstPlayer()
    }

    // #### matchPhase decidingFirstPlayer 

    _decideFirstPlayer = async (): Promise<void> => {
        const tossACoin = (): Players => {
            return Math.random() < .5 ? "p1" : "p2"
        }

        if (this.matchPhase.name !== "init") return;

        this.matchPhase_emits = { name: "decidingFirstPlayer", data: { step: "miniGame" } };
        await this.wait(2)
        const firstPlayerDecider = tossACoin()

        this.matchPhase_emits = { name: "decidingFirstPlayer", data: { step: "waitingDecision", decider: firstPlayerDecider } }

        if (firstPlayerDecider == "p2") {
            await this.wait(3)
            this.setFirstPlayer(tossACoin())
        }
    }

    setFirstPlayer = async (player: Players) => {
        this.matchPhase_emits = { name: "decidingFirstPlayer", data: { step: "decided", firstPlayer: player } }

        await this.wait(3)

        this.startDuel()
    }

    // #### matchPhase duel

    private _updateMatchPhaseDuelData_mayEmit = (newDuelData: Partial<MatchPhaseData_duel>, /** (Default true) */ shouldEmit: boolean = true) => {
        if (this.matchPhase.name != "duel") return;
        this._matchPhase = { ...this.matchPhase, data: { ...this.matchPhase.data, ...newDuelData } }
        if (shouldEmit) this.emit();
    }

    startDuel = async () => {
        const createCardInstancesFromDeck = (deck: number[]): CardInstance[] => {
            return deck.map((cardId) => new CardInstance(cards[cardId], true))
        }

        const populateStartingBoard = () => {
            for (const player of Object.keys(this._playersData) as Players[]) {
                const playerData = this._playersData[player];

                const deckCards = createCardInstancesFromDeck(playerData.deck)
                const exDeckCards = createCardInstancesFromDeck(playerData.exDeck)

                this.updateZone_mayEmit(player, "deck", () => deckCards)
                this.updateZone_mayEmit(player, "exDeck", () => exDeckCards)
            }
        }



        // Validation

        if (!(this._matchPhase.name === "decidingFirstPlayer" && this._matchPhase.data.step === "decided")) return;

        // Crée le board initial

        populateStartingBoard()

        // Go to turn 1

        const firstPlayer = this._matchPhase.data.firstPlayer;
        this.matchPhase_emits = {
            name: "duel", data: {
                firstPlayer: firstPlayer,
                currentPlayer: firstPlayer,
                turnNb: 1,
                winner: undefined,
                defeatCause: undefined,
                turnPhase: { name: "standby" },
            }
        }

        if (this.matchPhase.name == "duel") {
            const playerText = (this.matchPhase.data.currentPlayer == "p1" ? "Vous commencez" : "L'adversaire commence") + " en premier";
            addMatchLog(`--- Tour ${this.matchPhase.data.turnNb} ---\n${playerText}`, true);
        }
    }

    private _switchPlayerTurn_emits = () => {
        if (this.matchPhase.name != "duel") return;

        let maybeNewTurnNb = this.matchPhase.data.turnNb + (this.matchPhase.data.currentPlayer == this.matchPhase.data.firstPlayer ? 0 : 1);
        const newCurrentPlayer = this.matchPhase.data.currentPlayer == "p1" ? "p2" : "p1"

        this._updateMatchPhaseDuelData_mayEmit({ currentPlayer: newCurrentPlayer, turnNb: maybeNewTurnNb })

        const playerText = this.matchPhase.data.currentPlayer == "p1" ? "Vous" : "Adversaire"
        addMatchLog(`--- Tour ${this.matchPhase.data.turnNb} ---\n${playerText}`, true);
    }

    giveUp = (): void => {
        if (this._matchPhase.name != "duel") return

        this._matchPhase.data.winner = "p2"
        this._matchPhase.data.defeatCause = "gaveUp"
        this.emit()
    }
}



export default MatchManager;