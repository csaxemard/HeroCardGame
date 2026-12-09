/**
 * # matchPhaseMutations.ts  
 * 
 * - Fonction appelables uniquement par matchManager
 * - Fonctions pures qui modifient l'état du matchPhase, sans prendre de décision
 * - Si la fonction ne fait que poser un état → mutation. Si elle décide quel état poser selon des règles → action
 * - Une mutation n'emit jamais, une action peut emit si besoin
*/

import type { MatchPhase, MatchPhaseData_duel, TurnPhasesNames } from "@/types/match";



/**
 * - Modifie le data de matchPhase si on est en duel
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
 */
export function _updateDuelData(
    matchPhase: MatchPhase & { name: "duel" },
    newDuelData: Partial<MatchPhaseData_duel>,
): MatchPhase {
    return { ...matchPhase, data: { ...matchPhase.data, ...newDuelData } }
}

/**
 * - Change la phase du tour lors d'un duel
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
*/
export function _goToTurnPhase(
    matchPhase: MatchPhase & { name: "duel" },
    newPhase: TurnPhasesNames,
): MatchPhase {
    switch (newPhase) {
        case "standby":
            return _updateDuelData(matchPhase, { turnPhase: { name: "standby", data: {} } })
        case "draw":
            return _updateDuelData(matchPhase, { turnPhase: { name: "draw", data: {} } })
        case "flip":
            return _updateDuelData(matchPhase, { turnPhase: { name: "flip", data: { remainingNormalSummons: 1 } } })
        case "battle":
            return _updateDuelData(matchPhase, { turnPhase: { name: "battle", data: { hasAttacked: [] } } })
        case "shift":
            return _updateDuelData(matchPhase, { turnPhase: { name: "shift", data: { hasShifted: [] } } })
        case "end":
            return _updateDuelData(matchPhase, { turnPhase: { name: "end", data: {} } })
    }
}
