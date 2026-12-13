import type { DuelData, TurnPhasesNames } from "@/Types/Match";
import type MatchManager from "./matchManager";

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

    _assertCanSwitchTurnPhase(
        matchM: MatchManager,
        phase: TurnPhasesNames,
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
    _assertCanSwitchTurnPhase: (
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
}



export default _matchM_asserts;