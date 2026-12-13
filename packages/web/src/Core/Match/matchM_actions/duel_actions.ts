/**
 * # duelActions.ts  
 * - Fonctions qui modifient le matchPhase du match, quand on est en phase de duel
*/

import type { CardInstance, DefeatCauses, Players, TurnPhasesNames, ZonesNames } from "@/Types/Match";
import Utils from "@/utils";
import _board_mutations from "@/Core/Match/matchM_mutations/board_mutations";
import type MatchManager from "../matchManager";
import _duel_mutations from "../matchM_mutations/duel_mutations";
import _board_queries from "../matchM_queries/board_queries";
import _matchM_asserts from "../matchM_asserts";




/**
 * - Fonctions qui modifient le matchPhase du match, quand on est en phase de duel
 *  - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
 */
const _duel_actions = {
    /**
     * - Go to turn 1
     * - Crée le board initial
     * - Pioche 4 cartes par joueur
     * - Invoque premier hero
     * - (async) Soit await _startduel(), soit void _startduel() (fire and forget, pas besoin d'attendre la promise pour continuer)
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _startDuel: async (
        matchM: MatchManager
    ) => {
        if (!(matchM.matchPhase === "decidingFirstPlayer" && matchM.decidingFirstPlayer_phaseData.step === "decided")) throw new Error("[_startDuel] Impossible de commencer le duel si la phase de match n'est pas decidingFirstPlayer, à l'étape decided");

        matchM._matchPhase = "duel";
        matchM._duel = {
            firstPlayer: matchM.decidingFirstPlayer_phaseData.firstPlayer,
            currentPlayer: matchM.decidingFirstPlayer_phaseData.firstPlayer,
            turn: 0,
            winner: undefined,
            defeatCause: undefined,
            turnPhase: {
                name: "draw",
                data: { drawsRemaining: 0 },
            }
        }

        // Crée le board initial
        _board_mutations._populateStartingBoard(matchM, matchM.playersData)
        matchM._emit();

        await Utils.wait(.5)

        matchM._log("Chaque joueur pioche 4 cartes")
        for (let i = 0; i < 4; i++) {
            _board_mutations._drawCard(matchM, "p1")
            _board_mutations._drawCard(matchM, "p2")
            matchM._emit();
            await Utils.wait(.2);
        }

        await Utils.wait(.8)

        // Go to turn 1
        matchM._duel = {
            firstPlayer: matchM.decidingFirstPlayer_phaseData.firstPlayer,
            currentPlayer: matchM.decidingFirstPlayer_phaseData.firstPlayer,
            turn: 1,
            winner: undefined,
            defeatCause: undefined,
            turnPhase: {
                name: "draw",
                data: { drawsRemaining: 0 },
            }
        }
        matchM._emit();

        _duel_actions._startAPhase(matchM, "draw")
    },


    /**
     * - Certaines phases ont des actions qui se déroulent quand la phase commence
     * - Cette fonction exécute ces actions en fonction de la phase
     * - (async)
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    _startAPhase: async (
        matchM: MatchManager,
        phase: TurnPhasesNames,
    ) => {
        _matchM_asserts._assertTurnPhase(matchM, phase)

        switch (phase) {
            case "draw":
                _matchM_asserts._assertTurnPhase(matchM, phase)
                if (matchM.duel.turn == 1) matchM._duel.turnPhase.data.drawsRemaining = 0;   // Le premier tour on ne pioche pas

                // Log le début du tour du joueur
                if (matchM.duel.turn == 1 && matchM.duel.currentPlayer == matchM.duel.firstPlayer) {
                    matchM._log(`--- Tour ${matchM.duel.turn} ---\n`
                        + `${(matchM.duel.currentPlayer == "p1" ? "Vous commencez" : "L'adversaire commence")} en premier`, true);
                } else {
                    matchM._log(`--- Tour ${matchM.duel.turn} ---\n`
                        + `${matchM.duel.currentPlayer == "p1" ? "Vous" : "Adversaire"}`, true);
                }

                // Si tour 1, on ne pioche pas, on attend que le joueur invoque son premier héro normal. c'est summonCard qui appellera endAPhase("draw")
                // Sinon, on attend que le joueur appuie sur la pioche. Et si déjà un héro, c'est draw qui appellera endAPhase("draw"), s'il n'y en a pas ce sera summonCard
                break;
            case "standby":
                await Utils.wait(1);
                await _duel_actions._endAPhase(matchM, "standby")
                break;
            case "flip":
                // C'est l'appui sur le bouton "Phase suivante" qui appellera endAPhase(flip)
                break;
            case "battle":
                // C'est l'appui sur le bouton "Phase suivante" qui appellera endAPhase(battle)
                break;
            case "shift":
                // C'est l'appui sur le bouton "Phase suivante" qui appellera endAPhase(battle)
                break;
            case "end":
                await Utils.wait(1);
                await _duel_actions._endAPhase(matchM, "end")
                break;
            default:
                break;
        }
    },

    /**
     * - Certaines phases ont des actions qui se déroulent quand la phase se termine
     * - Cette fonction exécute ces actions en fonction de la phase
     * - (async)
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    _endAPhase: async (
        matchM: MatchManager,
        phase: TurnPhasesNames,
    ) => {
        if (!_matchM_asserts._assertCanSwitchTurnPhase(matchM, phase)) return;

        switch (phase) {
            case "draw":
                if (matchM.duel.turn == 1) await Utils.wait(1);
                    
                
                _duel_mutations._goToNextTurnPhase(matchM, "standby")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "standby")
                return;
            case "standby":
                _duel_mutations._goToNextTurnPhase(matchM, "flip")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "flip")
                return;
            case "flip":
                _duel_mutations._goToNextTurnPhase(matchM, "battle")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "battle")
                return;
            case "battle":
                _duel_mutations._goToNextTurnPhase(matchM, "shift")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "shift")
                return;
            case "shift":
                _duel_mutations._goToNextTurnPhase(matchM, "end")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "end")
                return;
            case "end":
                _duel_mutations._goToNextTurnPhase(matchM, "draw")
                matchM._emit();
                await _duel_actions._startAPhase(matchM, "draw")
                return;
        }
    },

    /**
     * - Pioche une carte
     * - Puis, si draw phase, goToNextPhase. Si pas de carte à piocher, défaite.
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _drawCard: async (
        matchM: MatchManager,
        player: Players
    ) => {
        if (matchM.duel.turnPhase.name == "draw" && matchM.duel.currentPlayer == player && matchM.duel.turnPhase.data.drawsRemaining > 0) {
            _matchM_asserts._assertTurnPhase(matchM, "draw")

            for (let i = 0; i < matchM.duel.turnPhase.data.drawsRemaining; i++) {
                // Si impossible de piocher en draw phase, défaite
                if (matchM.board[player].deck.length == 0) {
                    _duel_actions._setWinner(matchM, player == "p1" ? "p2" : "p1", "cantDraw");
                    return;
                }

                _board_mutations._drawCard(matchM, player);
                matchM._duel.turnPhase.data.drawsRemaining -= 1
                matchM._emit();
            }

            // Si le joueur a déjà un héro sur son terrain après avoir pioché, on peut end draw phase
            if (matchM.board[player].hero.length > 0) {
                await _duel_actions._endAPhase(matchM, "draw")
            }
        }
    },

    /**
     * - Invoque une carte
     * - C'est la méthode à utiliser aussi pour invoquer un hero normal si aucun en draw phase, ça passe en standby et en flip aussi.
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    _summonCard: async (
        matchM: MatchManager,
        player: Players,
        cardToSummon: CardInstance,
        zone: ZonesNames,
    ) => {
        _matchM_asserts._assertMatchPhaseIsDuel(matchM)

        const cardLocation = _board_queries._getCardLocation(matchM, cardToSummon.uuid)

        if (cardLocation == undefined) throw new Error("[_summonCard] La carte n'existe pas sur le plateau");
        if (cardLocation.player != player) throw new Error("[_summonCard] Un joueur ne peut pas invoquer une carte de son adversaire");

        // Invoque hero normal si aucun en draw phase
        if (cardToSummon.card.category == "hero" && matchM.duel.turnPhase.name == "draw" && matchM.board[player].hero.length == 0) {
            _board_mutations._moveCardBetweenZones(matchM, player, "exDeck", player, "hero", cardToSummon)
            matchM._emit();

            // C'est la dernière action de la draw phase, on peut endAPhase(draw)
            await _duel_actions._endAPhase(matchM, "draw")
            return;
        }

        _board_mutations._moveCardBetweenZones(matchM, player, cardLocation.zone, player, zone, cardToSummon)
        matchM._emit();
    },

    /**
     * - Définit l'un des joueurs comme vainqueur du duel
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans`@/Core/Match/`
     */
    _setWinner: (
        matchM: MatchManager,
        winner: Players,
        defeatCause: DefeatCauses
    ): void => {
        _matchM_asserts._assertMatchPhaseIsDuel(matchM)

        matchM._duel = { ...matchM.duel, winner, defeatCause }
        matchM._emit()
    },
}



export default _duel_actions;