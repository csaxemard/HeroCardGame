// import type { Card_Type } from "@/types/cardGameElements";
import type { SuccessResultsStandard } from "@/types/globalApp";
import { CardInstance } from "./cardInstance";
import type { HalfBoardZonesConfig, PlayerData, Players, ZonesNames } from "@/types/match";
import { cards } from "../CardGameElements/allCards";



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

    // Explications fonctionnement Observer system : (Voir Obsidian > React > Tutos et procédures > Observer system)
    private _listeners = new Set<() => void>();
    private _observedVersion = 0;

    getObservedVersion() { return this._observedVersion }

    subscribe = (callback: () => void) => {
        // Note : On est obligé d'utiliser une fonction flêchée, sinon le mot-clé this ne fonctionne pas quand on passe matchManager.subscribe à useSyncExternalStore dans Match.tsx
        this._listeners.add(callback);
        return () => this._listeners.delete(callback);
    };

    private emit() { this._observedVersion++; this._listeners.forEach(listener => listener()); }



    private _playersData: Record<Players, PlayerData>;
    private _options: Options;
    private _error: string | undefined = undefined;
    private _matchPhase: "init" | "decidingFirstPlayer" | "duel" | "end" = "init";
    // private _duelUuid: string;
    // private _matchLog = [];
    // matchPhase decidingFirstPlayer vars :
    // private _firstPlayerDecider: Players | undefined = undefined;
    // private _firstPlayer: Players | undefined = undefined;
    // matchPhase duel vars :
    // private _currentPlayer: Players | undefined = undefined;
    // private _turnNb: number | undefined = undefined;
    // private _turnPhase: "standby" | "draw" | "flip" | "battle" | "shift" | undefined = undefined;
    private _boardComposition: Record<Players, HalfBoardZonesConfig>;
    private _cardInstancesLocations = new Map<string, { player: Players; zone: ZonesNames }>();
    // matchPhase end vars
    private _winner: Players | undefined = undefined;


    // Getters and setters

    public get error() { return this._error }
    public get matchPhase() { return this._matchPhase }
    public get boardComposition() { return this._boardComposition; }
    /** - Une liste de référence qui indique où est chaque cardInstance sur le plateau.
     * Doit être modifiée à chaque fois que matchManager.boardComposition est modifié */
    public get cardInstancesLocations() { return this._cardInstancesLocations; }
    public get winner() { return this._winner }
    // private set error_emits(value: string | undefined) {
    //     this.logAnEmit("error", this.error, value);
    //     this._error = value; this.emit();
    // }
    private set matchPhase_emits(value: "init" | "decidingFirstPlayer" | "duel" | "end") {
        this.logAnEmit("matchPhase", this.matchPhase, value);
        this._matchPhase = value; this.emit();
    }
    private set boardComposition_emits(value: Record<Players, HalfBoardZonesConfig>) {
        this.logAnEmit("boardComposition", this.boardComposition, value);
        this._boardComposition = value; this.emit();
    }
    private set winner_emits(value: Players | undefined) {
        this.logAnEmit("winner", this.winner, value);
        this._winner = value; this.emit();
    }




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



    // --- Methods for devtools and debugging ---

    debug_enableDebugOptions = () => {
        const windowc = (window as any)

        windowc.boardComposition = this.boardComposition;

        windowc.flipZoneCards = (player: Players, zone: ZonesNames) => {
            this.updateZone_mayEmit(player, zone, (prevCardInstances) => (
                prevCardInstances.map(cardinstance => {
                    cardinstance.isFaceDown = false
                    return cardinstance;
                })
            ))
        }

        windowc.moveCard = (sourceZonePlayer: Players, sourceZone: ZonesNames, targetZonePlayer: Players, targetZone: ZonesNames, cardInstanceToMove: CardInstance, indexInTargetZone?: number) => {
            this.moveCardBetweenZones_emits(sourceZonePlayer, sourceZone, targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone)
        }

        windowc.moveRandomCardsFromZone = (numberToMove: number, sourceZonePlayer: Players, sourceZone: ZonesNames,) => {
            const zonenames = ["hero", "swordL", "swordR", "shield", "archerL", "archerR", "field", "deck", "exDeck", "gy", "exGy", "ban", "hand"] as ZonesNames[]

            for (let i = 0; i < numberToMove; i++) {
                const targetZone = zonenames[Math.floor(Math.random() * zonenames.length)]

                this.moveCardBetweenZones_emits(sourceZonePlayer, sourceZone, sourceZonePlayer, targetZone, this.boardComposition[sourceZonePlayer][sourceZone].content[0])
            }
        }
    }



    // --- Methods for managing this class ---

    private logAnEmit = (variableName: string, previousValue: any, newValue: any) => {
        this._options.logAllEmits && console.log(`[MatchManager] Update ${variableName} :`, previousValue, "->", newValue)
    }

    getCardInstanceByUuid = (uuid: string): CardInstance | undefined => {
        const loc = this._cardInstancesLocations.get(uuid);
        if (!loc) return undefined;
        return this._boardComposition[loc.player][loc.zone].content.find(ci => ci.uuid === uuid);
    };



    // --- Methods for updating the board ---

    /**
     * - Change le contenu d'une zone de _boardComposition
     * 
     * #### Usage :
     * ```ts
     * this.updateZone("p2", "hand", previousCards => [...previousCards, newCardInstance]);   // Ajouter une carte à la zone
     * this.updateZone("p2", "hand", previousCards => previousCards.filter(cardInstance => cardInstance.uuid !== "uuidSpecifique"));   // Supprimer une carte de la zone
     * ```
     */
    private updateZone_mayEmit = (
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


        if (shouldEmit) this.boardComposition_emits = newBoardComposition;
        else this._boardComposition = newBoardComposition;

    }

    private removeCardFromZone_mayEmit = (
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
    };

    private addCardToZone_mayEmit = (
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
    };

    /** - Déplace une carte d'une zone à une autre */
    private moveCardBetweenZones_emits = (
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

    askToMoveCardBetweenZones = (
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
            console.error(validationResults.error);
            return;
        }

        this.removeCardFromZone_mayEmit(sourceZonePlayer, sourceZone, cardInstanceToMove.uuid, false);
        this.addCardToZone_mayEmit(targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone, false);

        this.emit()
        this._options.logAllEmits && console.log(`[MatchManager/moveCardBetweenZones_emits] Moved card from ${sourceZonePlayer}-${sourceZone} to ${targetZonePlayer}-${targetZone}`)
    }




    // --- Methods for matchPhase init ---


    initMatch(): SuccessResultsStandard {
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



        // Validations
        if (this._matchPhase != "init") return { success: false, error: `Erreur [${import.meta.url.split("/").at(-1)}]: ${ERROR_MSGS.wrongInitGameCall}` };
        const result = validatePlayersData()
        if (!result.success) { console.error(result.error); return result }

        this.matchPhase_emits = "decidingFirstPlayer";

        populateStartingBoard()

        if (this._options.debug) this.debug_enableDebugOptions()

        return { success: true }
    }



    // --- Methods for matchPhase decidingFirstPlayer ---

    giveUp = (): void => {
        this.winner_emits = "p2"
    }



    // --- Methods for matchPhase duel ---



    // --- Methods for matchPhase end ---

}



export default MatchManager;