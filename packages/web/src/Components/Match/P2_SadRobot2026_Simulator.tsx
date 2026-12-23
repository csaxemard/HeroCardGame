import { canFightCategories } from "@/Core/CardGameElements/cardGameElements_constants";
import { canAttackZones, canGetAttackedZones, monsterZones } from "@/Core/Match/match_constants";
import type MatchManager from "@/Core/Match/matchManager"
import type { CardInstance } from "@/Types/Match";
import Utils from "@/utils";
import { useEffect, useRef, useSyncExternalStore } from "react"

export default function P2_SadRobot2026_Simulator({
    matchM,
}: {
    matchM: MatchManager,
}) {
    /** - Robot log */
    function rlog(text: string, centered?: boolean) {
        matchM._log("[SadRobot2026] " + text, centered)
    }

    async function doThings() {
        if (matchM.duel.turnPhase.name == "draw") {
            setTimeout(async () => {
                if (matchM.checkCanDraw("p2")) {
                    await Utils.wait(waitingtime);
                    matchM.drawCard("p2")
                    rlog("Je pioche")
                } else {
                    const cardToSummon = matchM.board.p2.exDeck.find(c => c.card.category == "hero") ?? (() => { throw new Error("Aucun héros n'a été trouvé dans l'exDeck de P2_Simulator") })()

                    await Utils.wait(waitingtime);
                    if (matchM.checkCanSummon("p2", cardToSummon, "hero")) {
                        cardToSummon.isFaceDown = false;
                        if (cardToSummon.card.atk !== "?" && cardToSummon.card.atk != undefined && cardToSummon.card.def !== "?" && cardToSummon.card.def != undefined) {
                            cardToSummon.card.atk += cardToSummon.card.atk * 2
                            cardToSummon.card.def -= cardToSummon.card.def / 2
                        }
                        matchM.summonCard("p2", cardToSummon, "hero")
                        rlog("Voici mon héros")
                    }
                }
            }, 100);
        }
        if (matchM.duel.turnPhase.name == "flip") {
            await Utils.wait(waitingtime);
            const summonOptions = matchM.board.p2.hand.flatMap(card =>
                monsterZones
                    .filter(zone => matchM.checkCanSummon("p2", card, zone))
                    .map(zone => ({ card, zone }))
            );

            if (summonOptions.length == 0) {
                matchM.endCurrPhase()
            } else {
                const { card: cardToSummon, zone } = summonOptions[Math.floor(Math.random() * summonOptions.length)]
                cardToSummon.isFaceDown = false
                matchM.summonCard("p2", cardToSummon, zone)
                rlog("J'invoque " + cardToSummon.card.name)
                matchM.endCurrPhase()
            }
        }
        if (matchM.duel.turnPhase.name == "battle") {
            const attackingCards: CardInstance[] = canAttackZones.map(zone => {
                const zoneContent = matchM.board.p2[zone];
                return zoneContent[zoneContent.length - 1]
            }).filter(maybeCard => maybeCard != undefined && canFightCategories.includes(maybeCard.card.category))

            for (const attackingCard of attackingCards) {
                if (!matchM.duel.turnPhase.data.hasAttacked.includes(attackingCard.uuid)) {
                    const heroIsProtected = (["swordL", "swordR"] as const).some(zone =>
                        matchM.board.p1[zone].some(ci => canFightCategories.includes(ci.card.category))
                    )
                    const potentialAttackZones = heroIsProtected ? canGetAttackedZones.filter(z => z !== "hero") : canGetAttackedZones
            
                    const potentialCardsToAttack: CardInstance[] = potentialAttackZones.map(zone => {
                        const zoneContent = matchM.board.p1[zone];
                        return zoneContent[zoneContent.length - 1]
                    }).filter((maybeCard): maybeCard is CardInstance => maybeCard != undefined && canFightCategories.includes(maybeCard.card.category) && maybeCard.card.def! < attackingCard.card.atk!)
                    if (potentialCardsToAttack.length == 0) continue;

                    const cardToAttack = potentialCardsToAttack[Math.floor(Math.random() * potentialCardsToAttack.length)]

                    await Utils.wait(waitingtime);
                    matchM.attack(attackingCard, cardToAttack)
                    rlog("J'attaque " + cardToAttack.card.name + " avec " + attackingCard.card.name)
                }
            }

            if (matchM.duel.winner == undefined) {
                await Utils.wait(waitingtime);
                rlog("Je termine mon tour")
                matchM.endCurrPhase()
            }
        }
        if (matchM.duel.turnPhase.name == "shift") {
            if (matchM.duel.turn > 1) {
                await Utils.wait(waitingtime);
                matchM.endCurrPhase()
            }
        }
    }



    // Logique

    const isDoingSth = useRef(false)
    const winnerHasWon = useRef(false)


    const waitingtime = matchM._options.debug ? .1 : 1

    useSyncExternalStore(matchM.subscribe, () => matchM.observedVersion);

    useEffect(() => {
        if (matchM.matchPhase != "duel") return

        if (matchM.duel.winner != undefined) {
            if (matchM.duel.winner == "p2" && !winnerHasWon.current) matchM._log("[SadRobot2026] J'ai gagné >:)");
            if (!winnerHasWon.current) winnerHasWon.current = true;
            return;
        };

        if (isDoingSth.current) return
        if (matchM.duel.turn > 0 && matchM.duel.currentPlayer == "p2") {
            isDoingSth.current = true
            doThings().finally(() => { isDoingSth.current = false })
        }
    }, [matchM.observedVersion])

    return (
        <>
        </>
    )
}