import { CardInstance } from "./cardInstance";
import type { Board, DecidingFirstPlayer_PhaseData, DuelData, MatchPhasesNames, PlayerData, Players, TurnPhasesNames, ZonesNames } from "@/Types/Match";
import type { MatchLogStore } from "./matchLogStore";
import _board_mutations from "./matchM_mutations/board_mutations";
import _init_actions from "./matchM_actions/init_actions";
import _decidingFirstPlayer_actions from "./matchM_actions/decidingFirstPlayer_actions";
import _duel_actions from "./matchM_actions/duel_actions";
import _board_queries from "./matchM_queries/board_queries";
import _matchM_asserts, { type TurnPhaseForName } from "./matchM_asserts";
import Utils from "@/utils";



interface Options {
    debug?: boolean,
    noAnim?: boolean,
    noWaitingTime?: boolean,
    canAlwaysSummon?: boolean
    canAlwaysDraw?: boolean
    canSuummonFromAnywhere?: boolean
    customStart?: undefined | ((matchM: MatchManager) => void),
    bypassValidatePlayersData?: boolean,
    bypassDecideFirstPlayer?: Players,
    logAllEmits?: boolean,
}

interface MatchMAssertsPublic {
    assertMatchPhaseIsDuel(): asserts this is MatchManager & { _duel: DuelData },

    assertTurnPhase<Name extends TurnPhasesNames>(expectedPhase: Name): asserts this is MatchManager & {
        _duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
        duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
    },

    checkCanSwitchTurnPhase(phase: TurnPhasesNames): boolean,
}



/**
 * - Classe qui s'occupe de la gestion du match 
 * #### Usage
 * ```tsx
 * const matchManager = new MatchManager(testPlayersData.player, testPlayersData.opponent);
 * ```
 */
export default class MatchManager implements MatchMAssertsPublic {
    // Observer system

    private _listeners = new Set<() => void>();
    private _observedVersion = 0;

    public get observedVersion(): number { return this._observedVersion }

    subscribe = (callback: () => void) => {
        // Note : On est obligé d'utiliser une fonction flêchée, sinon le mot-clé this ne fonctionne pas quand on passe matchManager.subscribe à useSyncExternalStore dans Match.tsx
        this._listeners.add(callback);
        return () => this._listeners.delete(callback);
    };

    /**
     * - Appelle les callbacks de tous les listeners subscribed à l'observer system du MatchManager
     * - Concrètement, permet de re-render tous les Composants qui sont subscribed
     * - On le fait quand une variable à changé et qu'on veut que le changement apparaisse pour l'utilisateur
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`) 
    */
    public _emit() {
        this._observedVersion++;
        this._listeners.forEach(listener => listener());
    }
    // Explications fonctionnement Observer system : (Voir Obsidian > React > Tutos et procédures > Observer system)
    /** */



    // Variables

    /**
     *  - Les options du match (utilisé surtout pour le debug, pour l'instant) 
     *  - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/matchM_*`
     */
    public _options: Options;
    /**
     * - Référence au store qui gère le MatchLog (msgs, ajout msg, trigger re-render composant MatchLog) 
     */
    private _logStore: MatchLogStore;
    /**
     *  - (readonly) Les données d'origine de chaque joueur (nom, deck et exDeck) 
     */
    public readonly playersData: Record<Players, PlayerData>;
    /**
     * - Définit la phase actuelle du match
     * - Usage : Cette variable est surtout utilisée pour l'écriture, pour la lecture on va préférer `MatchManager.duel` qui n'est jamais undefined
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
    */
    public _matchPhase: MatchPhasesNames = "init";
    /**
     * - (readonly) Contient la phase actuelle du match
     */
    public get matchPhase(): Readonly<MatchPhasesNames> { return this._matchPhase; }
    /**
     * - Contient les données spécifiques à la phase decidingFirstPlayer du match
     * - Usage : Cette variable est surtout utilisée pour l'écriture, pour la lecture on va préférer `MatchManager.decidingFirstPlayer_phaseData` qui n'est jamais undefined
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    public _decidingFirstPlayer_phaseData: DecidingFirstPlayer_PhaseData | undefined = undefined;
    /**
     * - (readonly) Contient les données spécifiques à la phase decidingFirstPlayer du match
     */
    public get decidingFirstPlayer_phaseData(): DecidingFirstPlayer_PhaseData {
        if (this._decidingFirstPlayer_phaseData == undefined) throw new Error("Conseil du professeur : Chaque chose en son temps.");
        return this._decidingFirstPlayer_phaseData
    }
    /**
     * - Contient les données spécifiques à la phase duel du match
     * - Usage : Cette variable est surtout utilisée pour l'écriture, pour la lecture on va préférer `MatchManager.duel` qui n'est jamais undefined
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    public _duel: DuelData | undefined = undefined;
    /**
     * - (readonly) Contient les données spécifiques à la phase duel du match
     * - N'est jamais undefined
     */
    public get duel(): Readonly<DuelData> {
        if (this._duel == undefined) throw new Error("Ce n'est pas l'heure du dudududuel");
        return this._duel
    }
    /**
     * - Contient les cardInstances[] de chaque zone du plateau, pour chaque joueur
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/matchM_*`
     */
    public _board: Board;
    /**
     * - Contient les cardInstances[] de chaque zone du plateau, pour chaque joueur
     */
    public get board(): Readonly<Board> { return this._board; }

    public justDrewCardByClic = false
    public justChoseCard = false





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



    // Methods for devtools and debugging

    /**
     *  - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/matchM_*`
     */
    public _debug_enableDebugOptions = () => {
        const windowc = (window as any)

        windowc.matchM = this;

        windowc.board = () => this.board;
        windowc.duel = () => this.duel;

        windowc.d_flipZoneCards = (player: Players, zone: ZonesNames) => {
            _board_mutations._updateZoneContent(this, player, zone, (prevCardInstances) => (
                prevCardInstances.map(cardinstance => {
                    cardinstance.isFaceDown = false
                    return cardinstance;
                })
            ))
            this._emit();
        }

        windowc.d_moveCard = (sourceZonePlayer: Players, sourceZone: ZonesNames, targetZonePlayer: Players, targetZone: ZonesNames, cardInstanceToMove: CardInstance, indexInTargetZone?: number) => {
            if (!["duel", "end"].includes(this._matchPhase)) return;

            _board_mutations._moveCardBetweenZones(this, sourceZonePlayer, sourceZone, targetZonePlayer, targetZone, cardInstanceToMove, indexInTargetZone)
        }

        windowc.d_moveRandomCardsFromZone = (numberToMove: number, sourceZonePlayer: Players, sourceZone: ZonesNames,) => {
            if (!["duel", "end"].includes(this._matchPhase)) return;

            const zonenames = ["hero", "swordL", "swordR", "shield", "archerL", "archerR", "field", "deck", "exDeck", "gy", "exGy", "ban", "hand"] as ZonesNames[]

            for (let i = 0; i < numberToMove; i++) {
                const targetZone = zonenames[Math.floor(Math.random() * zonenames.length)]

                _board_mutations._moveCardBetweenZones(this, sourceZonePlayer, sourceZone, sourceZonePlayer, targetZone, this._board[sourceZonePlayer][sourceZone][0])
            }
        }
    }



    // Methods for managing this class (and its systems)

    /**
     * - Ajoute un message au logStore, qui trigger le re-render du Composant MatchLog
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    public _log(text: string, isCentered = false) {
        this._logStore?.addLog(text, isCentered);
    }



    // --- MatchManager API : Public access to functions callable on UI interaction ---

    // Actions : 

    /**
     * - A utiliser une seule fois après avoir instancié le matchManager
     * - Valide les playerData
     * - Passe à la phase decidingFirstPlayer
     */
    initMatch = () => { _init_actions._initMatch(this) }

    /**
     * - Définit qui va commencer la partie
     * - Puis, commence le duel
     */
    setFirstPlayer = (player: Players) => { _decidingFirstPlayer_actions._setFirstPlayer(this, player) }

    /**
     * - Pioche une carte
     * - Puis, si draw phase, goToNextPhase. Si pas de carte à piocher, défaite.
     */
    drawCard = async (player: Players): Promise<CardInstance | undefined> => { return await _duel_actions._drawCard(this, player) }

    /**
     * - Invoque un héros normal si la zone héros est vide
     * - Puis, passe à la standby phase, et à la flip phase
     */
    summonCard = (summoningPlayer: Players, cardToSummon: CardInstance, targetZone: ZonesNames) => { _duel_actions._summonCard(this, summoningPlayer, cardToSummon, targetZone); this.justChoseCard = false }

    /** 
     * Abandonne le duel pour l'un des joueurs
     * */
    giveUp = (player: Players) => { _duel_actions._setWinner(this, player == "p1" ? "p2" : "p1", "gaveUp") }

    /** 
     * - Change la phase du tour lors d'un duel
     */
    endCurrPhase = () => { _duel_actions._endAPhase(this, this.duel.turnPhase.name) }

    /**
     * - Attaque une carte avec une autre carte lors d'un duel
     */
    attack = (attackingCard: CardInstance, defendingCard: CardInstance) => { _duel_actions._attack(this, attackingCard, defendingCard) }



    // MatchManager debug API : Public access to functions only for debugging

    // Prov test drag and drop
    moveCardBetweenZones = (sourceZonePlayer: Players, sourceZone: ZonesNames, targetZonePlayer: Players, targetZone: ZonesNames, cardInstanceToMove: CardInstance) => {
        _board_mutations._moveCardBetweenZones(this, sourceZonePlayer, sourceZone, targetZonePlayer, targetZone, cardInstanceToMove)
        this._emit();
    }
    // Prov test draw
    debug_drawCard = async (player: Players) => {
        this.justDrewCardByClic = true
        _board_mutations._drawCard(this, player)
        this._emit();
        await Utils.wait(1);
        this.justDrewCardByClic = false
    }

    // Queries

    /**
     * - Helper to retrieve a card instance based only on its uuid
     */
    getCardInstanceByUuid = (uuid: string): CardInstance | undefined => { return _board_queries._getCardInstanceByUuid(this, uuid) }

    /**
     * - Helper to retrieve the zone and zonePlayer where a card is located on the board
     */
    // getCardLocation = (uuid: string): { player: Players, zone: ZonesNames } | undefined => { return _board_queries._getCardLocation(this, uuid) }

    // Asserts

    /**
     * - Assert current match phase is duel
     */
    assertMatchPhaseIsDuel() { return _matchM_asserts._assertMatchPhaseIsDuel(this) }
    /**
     * - Assert current match phase is duel + Expected turn phase is current turn phase
     */
    assertTurnPhase<Name extends TurnPhasesNames>(
        expectedPhase: Name
    ): asserts this is MatchManager & {
        _duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
        duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
    } {
        _matchM_asserts._assertTurnPhase(this, expectedPhase);
    }
    /**
     * - Returns true if this turn phase is allowed to end
     */
    checkCanSwitchTurnPhase(phase: TurnPhasesNames) { return _matchM_asserts._checkCanSwitchTurnPhase(this, phase) }

    /**
     * - Retourne true si on a le droit de piocher
     */
    checkCanDraw(player: Players) { return _matchM_asserts._checkCanDraw(this, player) }

    /**
     * - Retourne true si on a le droit de faire une invocation
     */
    checkCanSummon(summoningPlayer: Players, cardToSummon: CardInstance, targetZone: ZonesNames) { return _matchM_asserts._checkCanSummon(this, summoningPlayer, cardToSummon, targetZone) }
}
