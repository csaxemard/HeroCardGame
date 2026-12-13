import type { TurnPhasesNames } from "@/Types/Match";
import type MatchManager from "../matchManager";
import { orderedTurnPhases } from "../match_constants";



/** 
 * - Fonctions qui modifient les données de duel du match, sans prendre aucune décision basée sur des règles de jeu
 * - Ces fonctions modifient elles-mêmes le matchManager qui leur est passé 
 * - Gestion des erreurs : Elles font des throw si l'action est physiquement irréalisable (eg: drawcard mais deck vide)
 *     - Elles ne font pas des throw ou des return error si l'action est interdite dans les règles du jeu, c'est aux actions de vérifier ça, pas aux mutations
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
 */
const _duel_mutations = {
    /**
     * - Change la phase du tour lors d'un duel
     * - Unsafe : Ne vérifie pas si on a le droit de passer à la phase selon les règles du jeu, il sera utilisé que par d'autres _duel_mutations de toute façon
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
    */
    _goToTurnPhase: (
        matchM: MatchManager,
        newPhase: TurnPhasesNames,
    ): void => {
        if (matchM.matchPhase != "duel") throw new Error("[_goToTurnPhase] Nécessite match phase duel");

        switch (newPhase) {
            case "draw":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "draw", data: { drawsRemaining: 1 } } }
                break;
            case "standby":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "standby", data: {} } }
                break;
            case "flip":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "flip", data: { remainingNormalSummons: 1 } } }
                break;
            case "battle":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "battle", data: { hasAttacked: [] } } }
                break;
            case "shift":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "shift", data: { hasShifted: [] } } }
                break;
            case "end":
                matchM._duel = { ...matchM.duel, turnPhase: { name: "end", data: {} } }
                break;
        }
    },

    /**
     * - Change de joueur pour ce tour, passe en draw phase. Incrémente le tour si tour complet.
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
     */
    _switchCurrentPlayer: (
        matchM: MatchManager
    ) => {
        // Incrémente le tour si currPlayer est l'adversaire
        let maybeNewTurn = matchM.duel.turn + (matchM.duel.currentPlayer == matchM.duel.firstPlayer ? 0 : 1);

        // Change de joueur et passe en draw phase
        const newCurrentPlayer = matchM.duel.currentPlayer == "p1" ? "p2" : "p1"
        matchM._duel = { ...matchM.duel, currentPlayer: newCurrentPlayer, turn: maybeNewTurn }
        _duel_mutations._goToTurnPhase(matchM, "draw")
    },

    /**
     * - Passe à la phase de tour suivante lors d'un duel, ou au joueur suivant si on est en end phase
     * - Retour : `newTurnPhase: TurnPhasesNames`
     *     - La phase à laquelle on est passé
     *     - Permet d'assert qu'on est bien allé à la phase attendue, par exemple
     *     - Ou bien de log qu'on a changé de joueur si newTurnPhase est draw
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
     */
    _goToNextTurnPhase: (
        matchM: MatchManager,
        expectedPhase?: TurnPhasesNames,
    ): void => {
        const currentPhase = matchM.duel.turnPhase.name
        const nextPhaseIndex = orderedTurnPhases.indexOf(currentPhase) + 1
        const nextPhase: TurnPhasesNames = nextPhaseIndex === orderedTurnPhases.length ? "draw" : orderedTurnPhases[nextPhaseIndex]

        if (expectedPhase != undefined) {
            if (nextPhase != expectedPhase) throw new Error(`[_goToNextTurnPhase] La phase à laquelle on passe (${nextPhase}) n'est pas celle attendue (${expectedPhase})`);
        }

        // Si la nextPhase c'est draw, switchPlayerTurn au lieu de goToTurnPhase("draw") directement
        if (nextPhase == "draw") {
            _duel_mutations._switchCurrentPlayer(matchM);
            return;
        }

        _duel_mutations._goToTurnPhase(matchM, nextPhase)
    },
}

export default _duel_mutations;