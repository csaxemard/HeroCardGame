import type { Players } from "@/Types/Match";
import Utils from "@/utils";
import type MatchManager from "../matchManager";
import _duel_actions from "./duel_actions";


const _decidingFirstPlayer_actions = {
    /**
     * - Utilise un mini jeu pour choisir aléatoirement qui va décider qui commencera la partie 
     * - Passe à l'étape waitingDecision
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _defineFirstPlayerDecider: async (
        matchM: MatchManager
    ): Promise<void> => {
        const tossACoin = (): Players => {
            return Math.random() < .5 ? "p1" : "p2"
        }



        if (matchM._matchPhase !== "init") throw new Error("[_defineFirstPlayerDecider] Nécessite matchPhase init");

        matchM._matchPhase = "decidingFirstPlayer"
        matchM._decidingFirstPlayer_phaseData = { step: "miniGame" }
        matchM._emit();

        await Utils.wait(1)
        const firstPlayerDecider = tossACoin()
        matchM._decidingFirstPlayer_phaseData = { step: "waitingDecision", decider: firstPlayerDecider }
        matchM._emit();

        if (firstPlayerDecider == "p2") {
            await Utils.wait(1.5)
            _decidingFirstPlayer_actions._setFirstPlayer(matchM, tossACoin())
        }
    },

    /**
     * - Définit qui va commencer la partie
     * - Puis, commence le duel
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _setFirstPlayer: async (
        matchM: MatchManager,
        player: Players
    ) => {
        if (matchM._matchPhase !== "decidingFirstPlayer" && matchM._decidingFirstPlayer_phaseData?.step == "waitingDecision") throw new Error("[_setFirstPlayer] Nécessite match phase decidingFirstPlayer et phase step waintingDecision");

        matchM._decidingFirstPlayer_phaseData = { step: "decided", firstPlayer: player }
        matchM._emit();

        await Utils.wait(1.5)

        _duel_actions._startDuel(matchM)
    },



}

export default _decidingFirstPlayer_actions;