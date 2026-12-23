import type MatchManager from "@/Core/Match/matchManager";
import type { CardInstance, Players, ZonesNames, ZonesReadableNames, ZoneContent, HalfBoardZones } from "@/Types/Match";
import { type CSSProperties, type JSX, useEffect, useLayoutEffect, useRef, useState } from "react";
import CardContainer from "./CardContainer";
import { canAttackZones, canGetAttackedZones, orderedTurnPhases, summonedZones } from "@/Core/Match/match_constants";
import { canFightCategories } from "@/Core/CardGameElements/cardGameElements_constants";
import { checkCardCanFight } from "@/Core/CardGameElements/cardGameElements_asserts";



/**
 * - Crée le plateau du match, avec le contenu de board (tiré du matchM)
 */
export default function BoardContainer({
    matchM,
    cb_setCardPreview = () => { }
}: {
    matchM: MatchManager,
        /** - (Default empty function) Called on card RClick, onPointerEnterCard if any attackingCard */ cb_setCardPreview: ((cardInstance: CardInstance, /** - (Default false) */ bypassCheckIsFaceDown?: boolean) => void)
}) {
    // Functions Handlers

    function zone_onDropHandler(player: Players, zone: ZonesNames) {
        if (draggedCard == undefined) return;

        const canSummon = matchM.checkCanSummon(player, draggedCard, zone)
        if (canSummon && zone != "hand") {
            matchM.summonCard(player, draggedCard, zone)
        } else if (matchM._options.canAlwaysSummon) {
            matchM.moveCardBetweenZones(draggedCard.player, draggedCard.zone, player, zone, draggedCard)
        } else {
            if ((draggedCard.card.category != "field" && zone == "field")) alert("Cette carte ne peut pas être invoquée dans la zone terrain")
            else if ((draggedCard.card.category == "field" && zone != "field")) alert("Cette carte ne peut être invoquée que dans la zone terrain")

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
                .then((cardDrew) => { if (cardDrew) cb_setCardPreview(cardDrew, true) });

            else if (matchM._options.canAlwaysDraw) {
                matchM.debug_drawCard(player)
                return
            }
        }
    }

    function zone_onPointerDown(e: React.PointerEvent, player: Players, zone: ZonesNames, zoneContent: CardInstance[]) {
        if (matchM.matchPhase != "duel") return
        if (matchM.duel.turnPhase.name != "battle") return

        if (zoneContent.length > 0) cb_setCardPreview(zoneContent[0])

        const canAttack = (
            player == matchM.duel.currentPlayer
            && canAttackZones.includes(zone)
            && zoneContent.length > 0
            && canFightCategories.includes(zoneContent[0].card.category)
            && checkCardCanFight(zoneContent[0].card)
            && !matchM.duel.turnPhase.data.hasAttacked.includes(zoneContent[0].uuid)
        )
        if (!canAttack) return

        const rect = e.currentTarget.getBoundingClientRect()
        set_attackingCard({ cardI: zoneContent[0], coords: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } })
    }

    function zone_onPointerUp(player: Players, zone: ZonesNames, hasCard: boolean) {
        if (matchM.matchPhase != "duel") return
        if (matchM.duel.turnPhase.name != "battle") return
        if (!attackingCard) return

        const canGetAttacked = (
            attackingCard.cardI.player != player
            && hasCard
            && canFightCategories.includes(matchM.board[player][zone][0].card.category)
            && checkCardCanFight(matchM.board[player][zone][0].card)
            && canGetAttackedZones.includes(zone)
        );
        const isHeroAndProtected = (
            canGetAttacked
            && zone == "hero"
            && (["swordL", "swordR"] as const).some(zone =>
                matchM.board[player][zone].some(ci => canFightCategories.includes(ci.card.category))
            )
        )
        if (!canGetAttacked) return
        if (isHeroAndProtected) {
            alert("Le héros est protégé par une carte en zone épée")
            return
        }

        const attackedCard = matchM.board[player][zone][0]
        matchM.attack(attackingCard.cardI, attackedCard)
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
                    callbackOnDragStart={() => { cb_setCardPreview(cardInstance); set_draggedCard(cardInstance) }}
                    callbackOnDragEnd={() => set_draggedCard(undefined)}
                    cb_onRClick={() => { cb_setCardPreview(cardInstance) }}
                />
            )
        );

        return (
            <div ref={player == "p1" ? handP1_ref : handP2_ref} className={`hand ${player}`}
                data-player={player} data-zone={"hand"}
                onDragOver={e => e.preventDefault()}
                onDrop={() => zone_onDropHandler(player, "hand")}
                onClick={() => zone_onClickHandler(player, "hand")}
            >{handContentJSX}</div>
        )
    }

    function createBoardJSX(): JSX.Element {
        function createZoneJSX(zonePlayer: Players, zoneName: ZonesNames, zoneContent: CardInstance[]): JSX.Element {
            const isDraggable = (matchM._options.canSuummonFromAnywhere || matchM._options.canAlwaysSummon)

            const hasCard: boolean = zoneContent.length > 0;
            const hasSeveralCards: boolean = zoneContent.length > 1;
            const dataNbCards = hasCard ? zoneContent.length : undefined    // data retourne un str, pour le content du before
            const enableRandomRotate = ["deck", "exDeck"].includes(zoneName)
            const canDraw = (zoneName == "deck" && zonePlayer == "p1" && matchM.checkCanDraw("p1"))
            const canAttack = (
                matchM.matchPhase == "duel"
                && matchM.duel.turnPhase.name == "battle"
                && zonePlayer == matchM.duel.currentPlayer
                && canAttackZones.includes(zoneName)
                && hasCard
                && canFightCategories.includes(zoneContent[0].card.category)
                && checkCardCanFight(zoneContent[0].card)
            )
            const canAttackAndHasAttacked = canAttack && matchM.duel.turnPhase.data.hasAttacked.includes(zoneContent[0].uuid)
            const canGetAttacked = (
                matchM.matchPhase == "duel"
                && matchM.duel.turnPhase.name == "battle"
                && attackingCard != undefined
                && attackingCard.cardI.player != zonePlayer
                && hasCard
                && canFightCategories.includes(zoneContent[0].card.category)
                && checkCardCanFight(zoneContent[0].card)
                && canGetAttackedZones.includes(zoneName)
            );
            const isHeroAndProtected = (
                canGetAttacked
                && zoneName == "hero"
                && (["swordL", "swordR"] as const).some(zone =>
                    matchM.board[zonePlayer][zone].some(ci => canFightCategories.includes(ci.card.category))
                )
            )

            const classes = (
                `zone ${zonePlayer} ${zoneName}`
                + (hasCard ? " hasCard" : " hasNoCard")
                + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                + (canDraw ? " canDraw" : "")
                + (canGetAttacked ? " canGetAttacked" : "")
                + (isHeroAndProtected ? " isHeroAndProtected" : "")
                + (canAttack ? " canAttack" : "")
                + (canAttackAndHasAttacked ? " canAttackAndHasAttacked" : "")
            )

            const styles = hasCard ? { "--nbCards": `${zoneContent.length}`, } as CSSProperties : {}

            const contentJSX: JSX.Element[] | string = (hasCard ?
                zoneContent.map((cardInstance, index) => (
                    <CardContainer key={cardInstance.uuid} matchM={matchM} cardUuid={cardInstance.uuid}
                        cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }}
                        zone={zoneName}
                        draggable={isDraggable}
                        indexInZone={hasSeveralCards ? index : undefined}
                        randomRotate={enableRandomRotate}
                        callbackOnDragStart={() => { cb_setCardPreview(cardInstance); set_draggedCard(cardInstance) }}
                        callbackOnDragEnd={() => set_draggedCard(undefined)}
                        cb_onRClick={() => { cb_setCardPreview(cardInstance) }}
                    />
                )) : zonesReadableNames[zoneName]
            );

            return (
                <div key={`${zonePlayer}-${zoneName}`} className={classes} style={styles}
                    data-player={zonePlayer} data-zone={zoneName} data-nb-cards={dataNbCards}
                    onDragOver={e => { if (draggedCard && draggedCard.player == zonePlayer || matchM._options.canAlwaysSummon) e.preventDefault() }}
                    onDrop={() => zone_onDropHandler(zonePlayer, zoneName)}
                    onClick={() => zone_onClickHandler(zonePlayer, zoneName)}
                    onPointerDown={(e) => { zone_onPointerDown(e, zonePlayer, zoneName, zoneContent) }}
                    onPointerEnter={() => { if (attackingCard && hasCard) cb_setCardPreview(zoneContent[0]) }}
                // onTouchMove={e=> {e.preventDefault()}}
                >{contentJSX}</div>
            )
        }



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

        /* Note (Ordre des cartes d'une pile) : zone[0] est au dessus, zone[-1] est en dessous */

        // Add zones
        for (const [player, halfBoardZones] of (Object.entries(matchM.board) as [Players, HalfBoardZones][])) {
            for (const [zoneName, zoneContent] of (Object.entries(halfBoardZones) as [ZonesNames, ZoneContent][])) {
                if (zoneName == "hand") continue;

                zonesJSX.push(createZoneJSX(player, zoneName, zoneContent))
            }
        }

        zonesJSX.push(createPhaseSwitchesJSX())
        zonesJSX.push(
            ["duel", "end"].includes(matchM.matchPhase) ? (
                <div className="duelIcons" key={"duelIcons"}>
                    {matchM.duel.turnPhase.name == "flip" && matchM.duel.currentPlayer == "p1" && matchM.duel.turnPhase.data.remainingNormalSummons > 0 &&
                        <div className="duelIcon" title={"Invocations normales restantes : " + matchM.duel.turnPhase.data.remainingNormalSummons}>
                            <svg className="icon"><use href="#remainingNormalSummons" /></svg>
                        </div>
                    }
                </div>
            ) : <></>
        )

        return (
            <div className="board">
                {zonesJSX}
            </div>
        )
    }

    function createPhaseSwitchesJSX(): JSX.Element {

        const halfHeroesOnPlayerBoard = summonedZones.flatMap(zone => matchM.board[matchM.duel.currentPlayer][zone])
            .filter(ci => ci.card.category === "halfHero")
        const isFirstTurnFirstPlayer = matchM.duel.turn === 1 && matchM.duel.currentPlayer === matchM.duel.firstPlayer
        const canManuallySwitchTurnPhase = (matchM.checkCanSwitchTurnPhase(matchM.duel.turnPhase.name)
            && !["draw", "standby", "end"].includes(matchM.duel.turnPhase.name)
            && !(isFirstTurnFirstPlayer && ["battle", "shift"].includes(matchM.duel.turnPhase.name))
            && !(matchM.duel.turnPhase.name === "shift" && halfHeroesOnPlayerBoard.length === 0)
        )

        return (
            ["duel", "end"].includes(matchM.matchPhase) ? (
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
                            {phase == "standby" ? "Stand\nby" : phase[0].toUpperCase() + phase.slice(1)}
                        </button>
                    )
                    )}
                    {matchM.duel.currentPlayer == "p1" && canManuallySwitchTurnPhase &&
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
    const [attackingCard, set_attackingCard] = useState<{ cardI: CardInstance, coords: { x: number, y: number } } | undefined>()

    // Ajuste l'overlap de la main quand nouvelle carte ou window resized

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

    // Gère le pointerDown et pointerUp si on a une attackingCard sélectionnée
    useLayoutEffect(() => {
        if (!attackingCard) return

        const onDocumentPointerUp = (event: PointerEvent) => {
            const target = document.elementFromPoint(event.clientX, event.clientY)
                ?.closest<HTMLElement>(".zone")

            try {
                if (target) {
                    const player = target.dataset.player as Players | undefined
                    const zone = target.dataset.zone as ZonesNames | undefined
                    if (player && zone) {
                        zone_onPointerUp(player, zone, matchM.board[player][zone].length > 0)
                    }
                }
            } finally {
                set_attackingCard(undefined)
            }
        }
        const onDocumentPointerCancel = () => set_attackingCard(undefined)

        document.addEventListener("pointerup", onDocumentPointerUp)
        document.addEventListener("pointercancel", onDocumentPointerCancel)
        return () => {
            document.removeEventListener("pointerup", onDocumentPointerUp)
            document.removeEventListener("pointercancel", onDocumentPointerCancel)
        }
    }, [attackingCard, matchM])



    return (
        <div className="BoardContainer">
            {createHandJSX("p2")}

            {createBoardJSX()}

            {createHandJSX("p1")}

            {attackingCard != undefined && <AttackLine from={attackingCard.coords} />}
        </div>
    );
}



function AttackLine({ from }: { from: { x: number; y: number } }) {
    const [to, setTo] = useState(from)

    useEffect(() => {
        const onMove = (e: PointerEvent) => setTo({ x: e.clientX, y: e.clientY })
        window.addEventListener("pointermove", onMove)
        return () => window.removeEventListener("pointermove", onMove)
    }, [])

    useEffect(() => setTo(from), [from])

    return (
        <svg className="attackLine">
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        </svg>
    )
}