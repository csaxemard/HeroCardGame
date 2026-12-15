import type { CardInstance, DuelData, Players, TurnPhasesNames, ZonesNames } from "@/Types/Match";
import type MatchManager from "./matchManager";
import _board_queries from "./matchM_queries/board_queries";

export type TurnPhaseForName<Name extends TurnPhasesNames> =
    Extract<DuelData["turnPhase"], { name: Name }>;

export interface MatchMAsserts {
    _assertMatchPhaseIsDuel(
        matchM: MatchManager
    ): asserts matchM is MatchManager & { _duel: DuelData },

    _assertTurnPhase<Name extends TurnPhasesNames>(
        matchM: MatchManager,
        expectedPhase: Name
    ): asserts matchM is MatchManager & {
        _duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
        duel: DuelData & { turnPhase: TurnPhaseForName<Name> };
    },

    _checkCanSwitchTurnPhase(
        matchM: MatchManager,
        phase: TurnPhasesNames,
    ): boolean,

    _checkCanDraw(
        matchM: MatchManager,
        player: Players,
    ): boolean,

    _checkCanSummon(
        matchM: MatchManager,
        summoningPlayer: Players,
        cardToSummon: CardInstance,
        targetZone: ZonesNames,
    ): boolean,

    _checkCanAttack(
        matchM: MatchManager,
        attackingPlayer: Players,
    ): boolean,
}



const _matchM_asserts: MatchMAsserts = {
    /**
     * - Assert current match phase is duel
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     * */
    _assertMatchPhaseIsDuel: (
        matchM: MatchManager
    ): asserts matchM is MatchManager & { _duel: DuelData } => {
        if (matchM.matchPhase !== "duel") throw new Error(`[duel_actions.qqch] Nécessite match phase duel`)
    },

    /** 
     * - Assert current match phase is duel + Expected turn phase is current turn phase
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     * */
    _assertTurnPhase: <Name extends TurnPhasesNames>(
        matchM: MatchManager, expectedPhase: Name
    ): asserts matchM is MatchManager & {
        _duel: DuelData & { turnPhase: TurnPhaseForName<Name> }
    } & {
        duel: DuelData & { turnPhase: TurnPhaseForName<Name> }
    } => {
        _matchM_asserts._assertMatchPhaseIsDuel(matchM)
        if (matchM.duel.turnPhase.name !== expectedPhase) throw new Error(`La phase actuelle (${matchM.duel.turnPhase.name}) n'est pas celle attendue (${expectedPhase})`);
    },

    /** 
     * - Returns true if this turn phase is allowed to end
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     * */
    _checkCanSwitchTurnPhase: (
        matchM: MatchManager,
        phase: TurnPhasesNames,
    ): boolean => {
        let canSwitchTurnPhase: boolean = true;

        switch (phase) {
            case "draw":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                // Si tour 1, on ne pioche pas, on attend que le joueur invoque son premier héro normal. c'est summonCard qui appellera endAPhase("draw")
                // Sinon, on attend que le joueur appuie sur la pioche. Et si déjà un héro, c'est draw qui appellera endAPhase("draw"), s'il n'y en a pas ce sera summonCard
                if (matchM.duel.turn > 1 && matchM.duel.turnPhase.data.drawsRemaining > 0) canSwitchTurnPhase = false;
                if (matchM.board[matchM.duel.currentPlayer].hero.length == 0) canSwitchTurnPhase = false;
                break;
            case "standby":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                break;
            case "flip":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                break;
            case "battle":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                break;
            case "shift":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                break;
            case "end":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                break;
        }
        return canSwitchTurnPhase

    },

    /**
     * - Retourne true si on a le droit de piocher
     */
    _checkCanDraw(
        matchM,
        player,
    ) {
        // Il faut qu'on soit en duel, et que ce soit le currentPlayer qui demmande à draw
        if (matchM.matchPhase != "duel") return false
        if (player != matchM.duel.currentPlayer) return false
        
        // il faut être en phase de draw
        if (matchM.duel.turnPhase.name != "draw") return false
        
        // Il faut qu'il reste des cartes dans le deck et qu'on ait encore des drawsRemaining
        if (matchM.board[player].deck.length == 0 || matchM.duel.turnPhase.data.drawsRemaining <= 0) return false

        return true
    },

    /**
     * - Retourne true si on a le droit de faire une invocation
     */
    _checkCanSummon(
        matchM,
        summoningPlayer,
        cardToSummon,
        targetZone
    ) {
        // Il faut qu'on soit en duel, et que c'est le currentPlayer qui demmande à summon
        if (matchM.matchPhase != "duel") return false
        if (summoningPlayer != matchM.duel.currentPlayer) return false

        const cardLocation = _board_queries._getCardLocation(matchM, cardToSummon.uuid)

        if (cardLocation == undefined) return false;

        // Il faut que la carte appartienne à celui qui demande le summon
        if (cardLocation.player != summoningPlayer) return false;

        switch (matchM.duel.turnPhase.name) {
            case "draw":
                // Si phase draw, il faut que la carte soit un héro, et qu'on summon vers zone héro vide, et qu'il ne reste aucune carte à piocher
                const canSummon_draw = (
                    cardToSummon.card.category == "hero"
                    && matchM.board[summoningPlayer].hero.length == 0
                    && matchM.duel.turnPhase.data.drawsRemaining == 0
                )
                if (canSummon_draw) return true
                break;
            case "flip":
                // Si phase flip, il faut aussi qu'on summon de la hand, vers une zone monstre vide, et qu'il nous reste des invocations normales
                const monsterZones: ZonesNames[] = ["swordL", "swordR", "archerL", "archerR", "shield", "field"]
                const canSummon_flip = (
                    cardLocation.zone == "hand"
                    && monsterZones.includes(targetZone)
                    && matchM.board[summoningPlayer][targetZone].length == 0
                    && matchM.duel.turnPhase.data.remainingNormalSummons > 0
                )

                if (cardToSummon.card.category == "field" && targetZone != "field") return false
                if (cardToSummon.card.category != "field" && targetZone == "field") return false
                if (canSummon_flip) return true
                break;
            default:
                return false;
        }

        return false
    },

    /**
     * - Retourne true si on a le droit de faire une invocation
     */
    _checkCanAttack(
        matchM,
        attackingPlayer,
    ) {
        // prov
        // Il faut qu'on soit en duel, et que c'est le currentPlayer qui demmande à attaquer et qu'on soit en battle phase
        if (matchM.matchPhase != "duel") return false
        if (matchM.duel.turnPhase.name != "battle") return false
        if (attackingPlayer != matchM.duel.currentPlayer) return false

        return true
    },

}



export default _matchM_asserts;