import type MatchManager from "@/Core/Match/matchManager";
import type { CardInstance, Players, ZonesNames, ZonesReadableNames, ZoneContent, HalfBoardZones } from "@/Types/Match";
import { type CSSProperties, type JSX, useState } from "react";
import CardContainer from "./CardContainer";
import { orderedTurnPhases } from "@/Core/Match/match_constants";



/**
 * - Crée le plateau du match, avec le contenu de board (tiré du matchM)
 */
export default function BoardContainer({
    matchM,
    cb_onCardRClick = () => { }
}: {
    matchM: MatchManager,
        /** - (Default empty function) */ cb_onCardRClick: ((cardInstance: CardInstance) => void)
}) {
    // Functions Handlers

    function zone_onDropHandler(player: Players, zone: ZonesNames) {
        if (draggedCard == undefined) return;

        const cardLocation = matchM.getCardLocation(draggedCard.uuid)
        if (cardLocation == undefined) return;

        matchM.moveCardBetweenZones(cardLocation.player, cardLocation.zone, player, zone, draggedCard)
    }

    function zone_onClickHandler(player: Players, zone: ZonesNames) {
        const canDraw = (
            zone == "deck"
            && matchM.matchPhase == "duel"
            && matchM.duel.turnPhase.name == "draw"
        )
        if (canDraw) {
            matchM.drawCard(player)
        }
    }

    function phaseSwitches_onClickHandler(e: React.MouseEvent) {
        if (matchM.matchPhase != "duel") return

        const phaseSwitch = (e.target as HTMLElement).closest("button.phaseSwitch") as HTMLElement
        if (phaseSwitch != undefined) {
            if (matchM.duel.currentPlayer == "p1") {
                // const phase = phaseSwitch.dataset.phase as TurnPhasesNames
                // matchM.tryGoToTurnPhase(phase) // prov disabled
            }
            return;
        }
        const nextPhase = (e.target as HTMLElement).closest("button.nextPhase") as HTMLElement
        if (nextPhase != undefined) {
            if (matchM.duel.currentPlayer == "p1") {
                matchM.endCurrPhase()
            }
            return;
        }
    }

    // Functions Create JSX

    function createHandJSX(player: Players): JSX.Element {
        const handContent = matchM.board[player].hand;

        const handContentJSX = (handContent.length == 0 ?
            <></>
            : handContent.map((cardInstance) =>
                <CardContainer key={cardInstance.uuid} cardProps={{ card: cardInstance.card, isFaceDown: player == "p2" }}
                    callbackOnDragStart={() => set_draggedCard(cardInstance)}
                    callbackOnDragEnd={() => set_draggedCard(undefined)}
                    cb_onRClick={() => { cb_onCardRClick(cardInstance) }}
                />
            )
        );

        return (
            <div className={`hand ${player}`}
                onDragOver={e => e.preventDefault()}
                onDrop={() => zone_onDropHandler(player, "hand")}
                onClick={() => zone_onClickHandler(player, "hand")}
            >{handContentJSX}</div>
        )
    }

    function createBoardJSX(): JSX.Element {
        let zonesJSX: JSX.Element[] = []
        const zonesReadableNames: Record<ZonesNames, ZonesReadableNames> = {
            hero: "Héros",
            swordL: "Épée",
            swordR: "Épée",
            shield: "Bouclier",
            archerL: "Archer",
            archerR: "Archer",
            field: "Terrain",
            deck: "Deck",
            exDeck: "Extra Deck",
            gy: "Cimetière",
            exGy: "Extra Cimetière",
            ban: "Bannie",
            hand: "Main",
        }

        /* Note : ordre d'affichage des cartes d'une zone
            Chaque zone contient CardInstance[]
            zone[0] est affiché derrière zone[1] qui est derrière ... zone[-1]
            zone[-1] est affiché au dessus de la pile
        */

        // Add zones
        for (const [player, halfBoardZones] of (Object.entries(matchM.board) as [Players, HalfBoardZones][])) {
            for (const [zoneName, zoneContent] of (Object.entries(halfBoardZones) as [ZonesNames, ZoneContent][])) {
                if (zoneName == "hand") continue;

                // Clamp le nombre de cartes à afficher si deck zone
                // Todo : Clamp à partir de la fin
                // Todo : ne plus clap les cartes des decks, mais enleve la shadow au cartes en dessous de 7 (à tester)
                const zoneContentClamped = ["deck", "exDeck"].includes(zoneName)
                    ? zoneContent.slice(0, 7)
                    : zoneContent;
                // console.log(["deck", "exDeck"].includes(zoneName), zoneContent.splice(7, 3))
                // const zoneContentClamped = ["deck", "exDeck"].includes(zoneName) ? zoneContent.splice(7) : zoneContent
                // const zoneContentClamped = zoneContent

                const hasCard: boolean = zoneContent.length > 0;
                const hasSeveralCards: boolean = zoneContent.length > 1;
                const dataNbCards = hasCard ? zoneContent.length : undefined    // data retourne un str, pour le content du before
                const enableRandomRotate = ["deck", "exDeck"].includes(zoneName)

                const classes = (
                    `zone ${player} ${zoneName}`
                    + (hasCard ? " hasCard" : " hasNoCard")
                    + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                )

                const styles = hasCard ? { "--nbCards": `${zoneContent.length}`, } as CSSProperties : {}

                const contentJSX: JSX.Element[] | string = (hasCard ?
                    zoneContentClamped.map((cardInstance, index) => (
                        <CardContainer key={cardInstance.uuid}
                            cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }}
                            indexInZone={hasSeveralCards ? index : undefined}
                            randomRotate={enableRandomRotate}
                            callbackOnDragStart={() => set_draggedCard(cardInstance)}
                            callbackOnDragEnd={() => set_draggedCard(undefined)}
                            cb_onRClick={() => { cb_onCardRClick(cardInstance) }}
                        />
                    )) : zonesReadableNames[zoneName]
                );

                zonesJSX.push(
                    <div key={`${player}-${zoneName}`} className={classes} style={styles}
                        data-nb-cards={dataNbCards}
                        onDragOver={e => e.preventDefault()}
                        onDrop={() => zone_onDropHandler(player, zoneName)}
                        onClick={() => zone_onClickHandler(player, zoneName)}
                    >{contentJSX}</div>
                )
            }
        }

        // Add phase switches
        zonesJSX.push(createPhaseSwitchesJSX())

        return (
            <div className="board">
                {zonesJSX}
            </div>
        )
    }

    function createPhaseSwitchesJSX(): JSX.Element {
        const canSwitchTurnPhase = matchM.assertCanSwitchTurnPhase(matchM.duel.turnPhase.name) && !["standby", "end"].includes(matchM.duel.turnPhase.name)

        return (
            matchM.matchPhase == "duel" ? (
                <div className={"phaseSwitches" + (matchM.duel.currentPlayer == "p1" ? " p1" : " p2")}
                    key={"phaseSwitches"}
                    onClick={(e) => phaseSwitches_onClickHandler(e)}
                >
                    {orderedTurnPhases.map(phase => (
                        <button key={phase} data-phase={phase}
                            className={
                                "phaseSwitch"
                                + (matchM.duel.turnPhase.name == phase ? " isCurrentPhase" : "")
                            }
                        >
                            {phase[0].toUpperCase() + phase.slice(1)}
                        </button>
                    )
                    )}
                    {matchM.duel.currentPlayer == "p1" && canSwitchTurnPhase &&
                        <button className="nextPhase">Phase suivante</button>
                    }
                </div>
            ) : <></>
        )
    }


    const [draggedCard, set_draggedCard] = useState<CardInstance | undefined>()



    return (
        <div className="BoardContainer">
            {createHandJSX("p2")}

            {createBoardJSX()}

            {createHandJSX("p1")}
        </div>
    );
}
