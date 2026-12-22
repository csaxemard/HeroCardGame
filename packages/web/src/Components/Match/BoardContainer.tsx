import type MatchManager from "@/Core/Match/matchManager";
import type { CardInstance, Players, ZonesNames, ZonesReadableNames, ZoneContent, HalfBoardZones } from "@/Types/Match";
import { type CSSProperties, type JSX, useLayoutEffect, useRef, useState } from "react";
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

        const canSummon = matchM.checkCanSummon(player, draggedCard, zone)
        if (canSummon && zone != "hand") {
            matchM.summonCard(player, draggedCard, zone)
        } else if (matchM._options.canAlwaysSummon) {
            matchM.moveCardBetweenZones(cardLocation.player, cardLocation.zone, player, zone, draggedCard)
        }
    }

    function zone_onClickHandler(player: Players, zone: ZonesNames) {
        if (zone == "deck" && matchM.board[player].deck.length > 0) {
            const canDraw = (
                matchM.matchPhase == "duel"
                && player == matchM.duel.currentPlayer
                && matchM.duel.currentPlayer == "p1"
                && matchM.checkCanDraw(player)
            )

            if (canDraw) matchM.drawCard(player)
            else if (matchM._options.canAlwaysDraw) {
                matchM.debug_drawCard(player)
                return
            }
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

        const areCardsDraggable = (
            player == matchM.duel.currentPlayer
            && matchM.duel.currentPlayer == "p1"
            && (matchM.duel.turnPhase.name == "flip" && matchM.duel.turnPhase.data.remainingNormalSummons > 0)
            || matchM._options.canSuummonFromAnywhere
        )

        const handContentJSX = (handContent.length == 0 ?
            <></>
            : handContent.map((cardInstance, index) =>
                <CardContainer key={cardInstance.uuid} matchM={matchM} cardUuid={cardInstance.uuid}
                    cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }}
                    zone="hand"
                    draggable={areCardsDraggable}
                    indexInZone={index}
                    callbackOnDragStart={() => set_draggedCard(cardInstance)}
                    callbackOnDragEnd={() => set_draggedCard(undefined)}
                    cb_onRClick={() => { cb_onCardRClick(cardInstance) }}
                />
            )
        );

        return (
            <div ref={player == "p1" ? handP1_ref : handP2_ref} className={`hand ${player}`}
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
                    ? zoneContent
                    : zoneContent;

                const isDraggable = (matchM._options.canSuummonFromAnywhere || matchM._options.canAlwaysSummon)

                const hasCard: boolean = zoneContent.length > 0;
                const hasSeveralCards: boolean = zoneContent.length > 1;
                const dataNbCards = hasCard ? zoneContent.length : undefined    // data retourne un str, pour le content du before
                const enableRandomRotate = ["deck", "exDeck"].includes(zoneName)
                const canDraw = (zoneName == "deck" && player == "p1" && matchM.checkCanDraw("p1"))
                const classes = (
                    `zone ${player} ${zoneName}`
                    + (hasCard ? " hasCard" : " hasNoCard")
                    + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                    + (canDraw ? " canDraw" : "")
                )

                const styles = hasCard ? { "--nbCards": `${zoneContent.length}`, } as CSSProperties : {}

                const contentJSX: JSX.Element[] | string = (hasCard ?
                    zoneContentClamped.map((cardInstance, index) => (
                        <CardContainer key={cardInstance.uuid} matchM={matchM} cardUuid={cardInstance.uuid}
                            cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }}
                            zone={zoneName}
                            draggable={isDraggable}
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
        const canSwitchTurnPhase = (matchM.checkCanSwitchTurnPhase(matchM.duel.turnPhase.name)
            && !["draw", "standby", "end"].includes(matchM.duel.turnPhase.name)
            && (matchM.duel.turn !== 1 || !["battle", "shift"].includes(matchM.duel.turnPhase.name))
        )

        return (
            matchM.matchPhase == "duel" ? (
                <div className={"phaseSwitches animateFadeIn" + (matchM.duel.currentPlayer == "p1" ? " p1" : " p2")}
                    key={"phaseSwitches-" + matchM.duel.currentPlayer}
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

    function adjustHandOverlap(container: HTMLElement) {
        const cards = Array.from(container.children) as HTMLElement[];
        if (cards.length < 8) {
            for (const c of cards) c.style.marginLeft = "0px";
            return;
        }
        const containerWidth = container.clientWidth;
        const cardWidth = cards[0].offsetWidth;
        const columnGap = getComputedStyle(container).columnGap;
        const gap = columnGap.endsWith("%")
            ? containerWidth * parseFloat(columnGap) / 100
            : parseFloat(columnGap) || 0;
        const totalWidth = cards.length * cardWidth + (cards.length - 1) * gap;

        if (totalWidth > containerWidth) {
            const deficit = totalWidth - containerWidth;
            const marginLeft = deficit / (cards.length - 1);
            for (let i = 1; i < cards.length; i++) {
                cards[i].style.marginLeft = `-${marginLeft}px`;
            }
        } else {
            for (let i = 1; i < cards.length; i++) {
                cards[i].style.marginLeft = "0px";
            }
        }
    };


    // --- Hooks ---

    const [draggedCard, set_draggedCard] = useState<CardInstance | undefined>()

    // Ajuste l'overlap quand nouvelle carte ou window resized
    const handP1_ref = useRef<HTMLDivElement>(null);
    const handP2_ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const container = handP1_ref.current;
        const containerP2 = handP2_ref.current;
        if (!container || !containerP2) return;

        adjustHandOverlap(container);
        adjustHandOverlap(containerP2);

        const observer = new ResizeObserver(() => adjustHandOverlap(container));
        observer.observe(container);
        observer.observe(containerP2);
        return () => observer.disconnect();
    }, [matchM.observedVersion]);





    return (
        <div className="BoardContainer">
            {createHandJSX("p2")}

            {createBoardJSX()}

            {createHandJSX("p1")}
        </div>
    );
}
