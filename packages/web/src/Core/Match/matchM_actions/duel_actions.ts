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
import { aliveZones } from "../match_constants";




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

        if (!matchM._options.customStart) await Utils.wait(.5)

        matchM._log("Chaque joueur pioche 4 cartes")
        for (let i = 0; i < 4; i++) {
            _board_mutations._drawCard(matchM, "p1")
            _board_mutations._drawCard(matchM, "p2")
            matchM._emit();
            if (!matchM._options.customStart) await Utils.wait(.2);
        }
        if (!matchM._options.customStart) await Utils.wait(.8)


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

        // debug custom start state
        if (matchM._options.customStart != undefined) {
            matchM._options.customStart(matchM)
            matchM._emit()
            await Utils.wait(1)
            _duel_actions._endAPhase(matchM, "end")
            return
        }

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
                _matchM_asserts._assertTurnPhase(matchM, phase)
                matchM._log("Invocations normales restantes : " + matchM.duel.turnPhase.data.remainingNormalSummons)
                // C'est l'appui sur le bouton "Phase suivante" qui appellera endAPhase(flip)
                break;
            case "battle":
                if (matchM.duel.turn == 1 && matchM.duel.currentPlayer == matchM.duel.firstPlayer) {
                    await Utils.wait(1);
                    await _duel_actions._endAPhase(matchM, "battle")
                }
                // C'est l'appui sur le bouton "Phase suivante" qui appellera endAPhase(battle) (sauf tour 1)
                break;
            case "shift":
                const halfHeroesOnPlayerBoard = Object.values(matchM.board[matchM.duel.currentPlayer]).flat()
                    .filter(card => card.card.category === "halfHero")


                if (halfHeroesOnPlayerBoard.length > 0 && matchM.duel.turn > 1) {
                    // On attend que le player appuie sur phase suivante
                    break;
                } else if (halfHeroesOnPlayerBoard.length == 0) {
                    // matchM._log("Vous n'avez pas de demi-héros à déplacer")
                } else {
                    // matchM._log("On ne déplace pas de demi-héros au premier tour")
                }
                await Utils.wait(1);
                await _duel_actions._endAPhase(matchM, "shift")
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
        if (!_matchM_asserts._checkCanSwitchTurnPhase(matchM, phase)) return;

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
        // Si draw phase normale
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
        summoningPlayer: Players,
        cardToSummon: CardInstance,
        targetZone: ZonesNames,
    ) => {
        _matchM_asserts._assertMatchPhaseIsDuel(matchM)

        const canSummon = _matchM_asserts._checkCanSummon(matchM, summoningPlayer, cardToSummon, targetZone)
        if (!canSummon) throw new Error("[_summonCard] Invocation non autorisée");

        // Draw phase, invocation héro normal
        if (matchM.duel.turnPhase.name == "draw") {
            _board_mutations._moveCardBetweenZones(matchM, summoningPlayer, "exDeck", summoningPlayer, "hero", cardToSummon)
            matchM._emit();

            // C'est la dernière action de la draw phase, on peut endAPhase(draw)
            await _duel_actions._endAPhase(matchM, "draw")
            return;
        }

        // Flip phase, invocation normale de la hand vers une zone monstre
        if (matchM.duel.turnPhase.name == "flip") {
            const loc = _board_queries._getCardLocation(matchM, cardToSummon.uuid)
            if (loc == undefined) throw new Error("[_summonCard] La carte n'existe pas sur le plateau");
            _board_mutations._moveCardBetweenZones(matchM, summoningPlayer, loc.zone, summoningPlayer, targetZone, cardToSummon)
            _matchM_asserts._assertTurnPhase(matchM, "flip")
            matchM._duel.turnPhase.data.remainingNormalSummons--
            matchM._emit();
            matchM._log("Invocations normales restantes : " + matchM.duel.turnPhase.data.remainingNormalSummons)
            return;
        }
    },

    /**
     * - Attaque une carte avec une autre carte lors d'un duel
     * - #### (Private for matchManager modules) Accès autorisé uniquement aux modules situés dans `@/Core/Match/`
     */
    _attack: (matchM: MatchManager, attackingCard: CardInstance, defendingCard: CardInstance) => {
        _matchM_asserts._assertTurnPhase(matchM, "battle")
        if (attackingCard.card.atk == undefined || defendingCard.card.def == undefined) throw new Error("[_attack] L'une des cartes de l'attaque n'a pas de stats");
        if (attackingCard.card.atk == "?" || defendingCard.card.def == "?") throw new Error("[_attack] L'une des cartes de l'attaque a une stat inconnue");

        const [attackingCardLoc, defendingCardLoc] = [_board_queries._getCardLocation(matchM, attackingCard.uuid), _board_queries._getCardLocation(matchM, defendingCard.uuid)]
        if (!attackingCardLoc || !defendingCardLoc) throw new Error("[_attack] L'une des cartes de l'attaque n'est pas sur le plateau");

        // attack logic

        if (!matchM._duel.turnPhase.data.hasAttacked.includes(attackingCard.uuid)) {
            if (attackingCard.card.atk > defendingCard.card.def) {
                _board_mutations._moveToGy(matchM, defendingCard)
            } else if (attackingCard.card.atk == defendingCard.card.def) {
                _board_mutations._moveToGy(matchM, defendingCard)
                _board_mutations._moveToGy(matchM, attackingCard)
            } else if (attackingCard.card.atk < defendingCard.card.def) {
                _board_mutations._moveToGy(matchM, attackingCard)
            }
            matchM._duel.turnPhase.data.hasAttacked.push(attackingCard.uuid)

            // check if win if a hero was in the attack

            if ([attackingCard.card.category, defendingCard.card.category].includes("hero")) {
                for (const player of ["p1", "p2"] as Players[]) {
                    const aliveCards = aliveZones.flatMap(zone => matchM.board[player][zone])
                    if (!aliveCards.some(card => card.card.category == "hero")) {
                        _duel_actions._setWinner(matchM, player === "p1" ? "p2" : "p1", "noHeroLeft")
                        break;
                    }
                }
            }

            matchM._emit();
        }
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