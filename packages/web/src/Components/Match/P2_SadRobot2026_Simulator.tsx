import type MatchManager from "@/Core/Match/matchManager"
import Utils from "@/utils";
import { useEffect, useSyncExternalStore } from "react"

export default function P2_SadRobot2026_Simulator({
    matchM,
}: {
    matchM: MatchManager,
}) {
    function rlog(text: string, centered?: boolean) {
        matchM._log("[SadRobot2026] " + text, centered)
    }

    async function doThings() {
        if (matchM.duel.turnPhase.name == "draw") {
            if (matchM.checkCanDraw("p2")) {
                await Utils.wait(waitingtime);
                matchM.drawCard("p2")
                rlog("Je pioche")
            } else {
                const cardToSummon = matchM.board.p2.exDeck.find(c=> c.card.id == 169)!
                await Utils.wait(waitingtime);
                if (matchM.checkCanSummon("p2", cardToSummon, "hero")) {
                    cardToSummon.isFaceDown = false;
                    if (cardToSummon.card.atk !== "?" && cardToSummon.card.atk != undefined && cardToSummon.card.def !== "?" && cardToSummon.card.def != undefined) {
                        cardToSummon.card.atk -= cardToSummon.card.atk / 2
                        cardToSummon.card.def += cardToSummon.card.def / 2
                    }
                    matchM.summonCard("p2", cardToSummon, "hero")
                    // rlog("Voici mon premier héros.")
                }
            }
        }
        if (matchM.duel.turnPhase.name == "flip") {
            const cardToSummon = matchM.board.p2.hand[Math.floor(Math. random() * matchM.board.p2.hand.length)]
            const zone = "swordR"
            if (matchM.checkCanSummon("p2", cardToSummon, zone)) {
                await Utils.wait(waitingtime);
                cardToSummon.isFaceDown = false
                matchM.summonCard("p2", cardToSummon, zone)
                // rlog("J'invoque cette carte ! Mouahaha")
                matchM.endCurrPhase()
            }
        }
        if (matchM.duel.turnPhase.name == "battle") {
        }
    }



    // Logique

    const waitingtime = matchM._options.debug ? .1 : 1
    
    useSyncExternalStore(matchM.subscribe, () => matchM.observedVersion);

    useEffect(() => {
        if (matchM.matchPhase != "duel") return
        if (matchM.duel.winner == "p2") matchM._log("[SadRobot2026] J'ai gagné >:)")

        if (matchM.duel.currentPlayer == "p2") {
            doThings()
        }
    }, [matchM.observedVersion])

    return (
        <>
        </>
    )
}