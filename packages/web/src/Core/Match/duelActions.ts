/**
 * # duelActions.ts  
 * 
 * - Fonctions qui effectuent des actions selon des règles, lors du duel
 * - Si la fonction ne fait que poser un état → mutation. Si elle décide quel état poser selon des règles → action
 * - Elles sont préfixées de _ car elles sont destinées à être internes à matchManager
 * - Si un composant React veut les utiliser, il doit passer par le getter du matchManager
*/

import type { DefeatCauses, Players } from "@/types/match";
import Utils from "@/utils";
import { moveCardFromDeckToHand, populateStartingBoard } from "./boardMutations";
import type MatchManager from "./matchManager";
import { _goToTurnPhase, _updateDuelData } from "./matchPhaseMutations";




export function _startDuel(matchM: MatchManager) {
    if (!(matchM.matchPhase.name === "decidingFirstPlayer" && matchM.matchPhase.data.step === "decided")) return;

    // Crée le board initial

    let res = populateStartingBoard(matchM.board, matchM.cardsLocations, matchM.playersData)
    matchM._board = res.board
    matchM._cardsLocations = res.cardsLocations

    // Go to turn 1

    const firstPlayer = matchM.matchPhase.data.firstPlayer;
    matchM._matchPhase = {
        name: "duel", data: {
            firstPlayer: firstPlayer,
            currentPlayer: firstPlayer,
            turnNb: 1,
            winner: undefined,
            defeatCause: undefined,
            turnPhase: { name: "standby", data: {} },
        }
    }
    matchM._emit()

    // log
    if (matchM._matchPhase.name == "duel") {
        const playerText = (matchM._matchPhase.data.currentPlayer == "p1" ? "Vous commencez" : "L'adversaire commence") + " en premier";
        matchM._log(`--- Tour ${matchM._matchPhase.data.turnNb} ---\n${playerText}`, true);
    }
}

/**
 * - Pioche une carte
 * - Puis, si draw phase, goToNextPhase. Si pas de carte à piocher, défaite.
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
 */
export async function _drawCard(matchM: MatchManager, player: Players) {
    if (matchM.matchPhase.name != "duel") return;

    let moveCardResult = moveCardFromDeckToHand(matchM.board, matchM.cardsLocations, player);

    if (moveCardResult == undefined) {
        if (matchM.turnPhase?.name == "draw") _setWinner(matchM, player == "p1" ? "p2" : "p1", "cantDraw");
        return;
    };

    matchM._board = moveCardResult.board
    matchM._cardsLocations = moveCardResult.cardsLocations
    matchM._emit();

    if (matchM.turnPhase?.name == "draw") {
        await Utils.wait(1)   // Attente avant de changer de phase
        matchM._matchPhase = _goToTurnPhase(matchM.matchPhase, "flip")
        matchM._emit();
        return;
    }
}

/**
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
 */
export function _switchPlayerTurn(matchM: MatchManager) {
    if (matchM.matchPhase.name != "duel") return;

    let maybeNewTurnNb = matchM.matchPhase.data.turnNb + (matchM.matchPhase.data.currentPlayer == matchM.matchPhase.data.firstPlayer ? 0 : 1);
    const newCurrentPlayer = matchM.matchPhase.data.currentPlayer == "p1" ? "p2" : "p1"

    matchM._matchPhase = _updateDuelData(matchM.matchPhase, { currentPlayer: newCurrentPlayer, turnNb: maybeNewTurnNb })
    matchM._emit();

    const playerText = matchM.matchPhase.data.currentPlayer == "p1" ? "Vous" : "Adversaire"
    matchM._log(`--- Tour ${matchM.matchPhase.data.turnNb} ---\n${playerText}`, true);
}

/**
 * - Définit l'un des joueurs comme vainqueur du duel
 * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
 */
export function _setWinner(matchM: MatchManager, winner: Players, defeatCause: DefeatCauses): void {
    if (matchM.matchPhase.name != "duel") return

    matchM.matchPhase.data.winner = winner
    matchM.matchPhase.data.defeatCause = defeatCause
    matchM._emit()
}
