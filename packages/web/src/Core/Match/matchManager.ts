import type { SuccessResults } from "@/types/globalApp";
import { CardInstance } from "./cardInstance";
import type { Board, CardsLocations, MatchPhase, PlayerData, Players, TurnPhasesNames, ZonesNames } from "@/types/match";
import { cards } from "../CardGameElements/allCards";
import Utils from "@/utils";
import type { MatchLogStore } from "./matchLogStore";
import { moveCardBetweenZones, updateZoneContent } from "./boardMutations";
import * as duelActions from "./duelActions";
import * as matchPhaseMutations from "./matchPhaseMutations";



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
    wrongInitGameCall: "La méthode initMatch de MatchManager ne peut être appelée que si _matchPhase est 'init'",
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
 * - Classe qui s'occupe de la gestion du match 
 * #### Usage
 * ```tsx
 * const matchManager = new MatchManager(testPlayersData.player, testPlayersData.opponent);
 * ```
 */
export default class MatchManager {
    // Observer system

    private _listeners = new Set<() => void>();
    private _observedVersion = 0;

    getObservedVersion() { return this._observedVersion }

    subscribe = (callback: () => void) => {
        // Note : On est obligé d'utiliser une fonction flêchée, sinon le mot-clé this ne fonctionne pas quand on passe matchManager.subscribe à useSyncExternalStore dans Match.tsx
        this._listeners.add(callback);
        return () => this._listeners.delete(callback);
    };

    /**
     * - Appelle les callbacks de tous les listeners subscribed à l'observer system du MatchManager
     * - Concrètement, permet de re-render tous les Composants qui sont subscribed
     * - On le fait quand une variable à changé et qu'on veut que le changement apparaisse pour l'utilisateur
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/` 
    */
    public _emit() {
        this._observedVersion++;
        this._listeners.forEach(listener => listener());
    }
    // Explications fonctionnement Observer system : (Voir Obsidian > React > Tutos et procédures > Observer system)
    /** */



    // Variables

    /** - Les options du match (utilisé surtout pour le debug, pour l'instant) */
    private _options: Options;
    private _logStore: MatchLogStore;
    /** - (readonly) Les données d'origine de chaque joueur (nom, deck et exDeck) */
    public readonly playersData: Record<Players, PlayerData>;
    /** - Contient l'état actuel du match
     *  - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/` */
    public _matchPhase: MatchPhase = { name: "init" };
    /** - Contient les cardInstances[] de chaque zone du plateau, pour chaque joueur
     *  - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/` */
    public _board: Board;
    /** - Une liste de référence qui indique où se trouve chaque cardInstance sur le plateau (zone et joueur).
     *  - Doit être modifiée à chaque fois que matchManager._board est modifié 
     *  - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/` */
    public _cardsLocations = new Map<string, { player: Players; zone: ZonesNames; }>();

    // Public getters (accès externe pour lire certaines variables privées)

    /** - Contient l'état actuel du match */
    public get matchPhase(): Readonly<MatchPhase> { return this._matchPhase; }
    /** - Contient les cardInstances[] de chaque zone du plateau, pour chaque joueur */
    public get board(): Readonly<Board> { return this._board; }
    /** - Une liste de référence qui indique où se trouve chaque cardInstance sur le plateau (zone et joueur). */
    public get cardsLocations(): Readonly<CardsLocations> { return this._cardsLocations; }
    /** - Un raccourci pour `matchManager.matchPhase.data.turnPhase`. (Peut être undefined) */
    public get turnPhase() { return this._matchPhase.name === "duel" ? this._matchPhase.data.turnPhase : undefined; }



    constructor(p1Data: PlayerData, p2Data: PlayerData, options: Options = {}, logStore: MatchLogStore) {
        this.playersData = { p1: p1Data, p2: p2Data };
        this._options = options;
        this._logStore = logStore;

        this._board = {} as Board
        for (const player of ["p1", "p2"] as Players[]) {
            this._board[player] = {
                hero: [], swordL: [], swordR: [], shield: [], archerL: [], archerR: [], field: [], deck: [], exDeck: [], gy: [], exGy: [], ban: [], hand: [],
            }
        }
    }



    // ## Methods for devtools and debugging

    debug_enableDebugOptions = () => {
        const windowc = (window as any)

        windowc._board = this._board;

        windowc.d_flipZoneCards = (player: Players, zone: ZonesNames) => {
            if (!["duel", "end"].includes(this._matchPhase.name)) return;

            updateZoneContent(this.board, this.cardsLocations, player, zone, (prevCardInstances) => (
                prevCardInstances.map(cardinstance => {
                    cardinstance.isFaceDown = false
                    return cardinstance;
                })
            ))
        }

        windowc.d_moveCard = (sourceZonePlayer: Players, sourceZone: ZonesNames, targetZonePlayer: Players, targetZone: ZonesNames, cardInstanceToMove: CardInstance, indexInTargetZone?: number) => {
            if (!["duel", "end"].includes(this._matchPhase.name)) return;

            moveCardBetweenZones(this.board, this.cardsLocations, sourceZonePlayer, sourceZone, targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone)
        }

        windowc.d_moveRandomCardsFromZone = (numberToMove: number, sourceZonePlayer: Players, sourceZone: ZonesNames,) => {
            if (!["duel", "end"].includes(this._matchPhase.name)) return;

            const zonenames = ["hero", "swordL", "swordR", "shield", "archerL", "archerR", "field", "deck", "exDeck", "gy", "exGy", "ban", "hand"] as ZonesNames[]

            for (let i = 0; i < numberToMove; i++) {
                const targetZone = zonenames[Math.floor(Math.random() * zonenames.length)]

                moveCardBetweenZones(this.board, this.cardsLocations, sourceZonePlayer, sourceZone, sourceZonePlayer, targetZone, this._board[sourceZonePlayer][sourceZone][0])
            }
        }
    }



    // ## Methods for managing this class (and its systems)

    /** - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     * - Ajoute un message au logStore, qui trigger le re-render du Composant MatchLog
    */
    public _log(text: string, isCentered = false) {
        this._logStore?.addLog(text, isCentered);
    }

    getCardInstanceByUuid = (uuid: string): CardInstance | undefined => {
        const loc = this._cardsLocations.get(uuid);
        if (!loc) return undefined;
        return this._board[loc.player][loc.zone].find(ci => ci.uuid === uuid);
    };



    // ### matchPhase_init_actions

    initMatch = (): void => {
        const validatePlayersData = (): SuccessResults => {
            if (this._options.bypassValidatePlayersData) return { success: true }   // devtool-on bypassValidatePlayersData

            let error: string | undefined;

            Object.entries(this.playersData).forEach(([player, playerData]) => {
                const deckExistsOk = !(playerData.deck.length == 0)
                const deckMinCardsOk = playerData.deck.length >= VALID_DECK_DETAILS.deck.minCards
                const deckMaxCardsOk = playerData.deck.length <= VALID_DECK_DETAILS.deck.maxCards
                const exDeckMinCardsOk = playerData.exDeck.length >= VALID_DECK_DETAILS.exDeck.minCards
                const exDeckMaxCardsOk = playerData.exDeck.length <= VALID_DECK_DETAILS.exDeck.maxCards

                const duplicatesCounts: Record<number, number> = {}
                for (const id of playerData.deck) duplicatesCounts[id] = (duplicatesCounts[id] ?? 0) + 1
                const deckMaxDuplicatesOk = Object.values(duplicatesCounts).some(count => count <= VALID_DECK_DETAILS.deck.maxDuplicates)

                const exCards = playerData.exDeck.map(id => cards[id])
                const allCardsExistOk = !exCards.some(card => !card)

                const correctNbHeroesOk = exCards.filter(c => c?.category === "hero").length == VALID_DECK_DETAILS.exDeck.correctNbHeroes
                const maxDarkHeroesOk = exCards.filter(c => c?.category === "darkHero").length <= VALID_DECK_DETAILS.exDeck.maxDarkHeroes
                const maxMultiHeroesOk = exCards.filter(c => c?.category === "multiHero").length <= VALID_DECK_DETAILS.exDeck.maxMultiHeroes
                const maxHalfHeroesOk = exCards.filter(c => c?.category === "halfHero").length <= VALID_DECK_DETAILS.exDeck.maxHalfHeroes

                if (!deckExistsOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.emptyDeckOrExDeck}`; return { success: false, error } };
                if (!(deckMinCardsOk && deckMaxCardsOk)) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongDeckCardsNb}`; return { success: false, error } };
                if (!(exDeckMinCardsOk && exDeckMaxCardsOk)) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongExDeckCardsNb}`; return { success: false, error } };
                if (!deckMaxDuplicatesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDuplicatesInDeck}`; return { success: false, error } };
                if (!allCardsExistOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.nonExistentCard}`; return { success: false, error } };
                if (!correctNbHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongHeroesNb}`; return { success: false, error } };
                if (!maxDarkHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDarkHeroes}`; return { success: false, error } };
                if (!maxMultiHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyMultiHeroes}`; return { success: false, error } };
                if (!maxHalfHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyHalfHeroes}`; return { success: false, error } };
            });

            if (error) return { success: false, error: [error] }
            return { success: true }
        }



        // Validations

        if (this._matchPhase.name != "init") { console.error(`Erreur [MatchManager]: ${ERROR_MSGS.wrongInitGameCall}`); return; }
        const result = validatePlayersData()
        if (!result.success) { console.error(result.error); return; }

        // Init match

        if (this._options.debug) this.debug_enableDebugOptions()

        if (this._options.bypassDecideFirstPlayer) {
            this._matchPhase = { name: "decidingFirstPlayer", data: { step: "decided", firstPlayer: "p1" } }
            this._emit();
            duelActions._startDuel(this)
            return
        }

        this._decideFirstPlayer()
    }

    // #### matchPhase_decidingFirstPlayer_actions

    private _decideFirstPlayer = async (): Promise<void> => {
        const tossACoin = (): Players => {
            return Math.random() < .5 ? "p1" : "p2"
        }

        if (this._matchPhase.name !== "init") return;

        this._matchPhase = { name: "decidingFirstPlayer", data: { step: "miniGame" } };
        this._emit();

        await Utils.wait(2)
        const firstPlayerDecider = tossACoin()
        this._matchPhase = { name: "decidingFirstPlayer", data: { step: "waitingDecision", decider: firstPlayerDecider } }
        this._emit();

        if (firstPlayerDecider == "p2") {
            await Utils.wait(3)
            this.setFirstPlayer(tossACoin())
        }
    }

    setFirstPlayer = async (player: Players) => {
        this._matchPhase = { name: "decidingFirstPlayer", data: { step: "decided", firstPlayer: player } }
        this._emit();

        await Utils.wait(3)

        duelActions._startDuel(this)
    }



    // Public access to actions callable on UI interaction

    /**
     * - Pioche une carte
     * - Puis, si draw phase, goToNextPhase. Si pas de carte à piocher, défaite.
     */
    drawCard = (player: Players) => { duelActions._drawCard(this, player) }
    /** 
     * Abandonne le duel pour l'un des joueurs
     * */
    giveUp = (player: Players) => { duelActions._setWinner(this, player == "p1" ? "p2" : "p1", "gaveUp") }
    /** 
     * - Change la phase du tour lors d'un duel
     */
    goToTurnPhase = (newPhase: TurnPhasesNames) => {
        if (this.matchPhase.name != "duel") return
        this._matchPhase = matchPhaseMutations._goToTurnPhase(this.matchPhase, newPhase)
        this._emit();
    }
    // summon = () => { duelActions._summon }
}


