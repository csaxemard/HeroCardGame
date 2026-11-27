import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type JSX } from "react";
import ModalCardFullscreen from "./ModalCardFullscreen";
import "./Match.css"
import MatchManager from "@/Core/Match/matchManager";
import type { FightingZoneConfig, DeckZoneConfig, GyZoneConfig, HalfBoardZonesConfig, HandZoneConfig, PlayerData, Players, ZonesNames, ZonesReadableNames, ZoneConfig } from "@/types/match";
import Card from "../CardGameElements/Card";
import { cards } from "@/Core/CardGameElements/allCards";
import { div } from "motion/react-client";
import FaceDownCard from "../CardGameElements/FaceDownCard";



export default function Match() {
    // --- Functions ---

    // About modalCardFullscreen
    // function hideModalCardFullscreen() { set_modalCardFullscreen({ isOpen: false, cardId: -1 }) }

    function createBoardContainerJSX(): JSX.Element {
        function createCardsHandJSX(player: Players): JSX.Element | JSX.Element[] {
            if (player == "p2") {
                const nbCardsHandP2 = matchManager.boardComposition.p2.hand.nbCards;
                return (
                    (nbCardsHandP2 == undefined || nbCardsHandP2 == 0)
                        ? <></>
                        : [...Array(nbCardsHandP2)].map((_, i) => <FaceDownCard key={i}></FaceDownCard>)
                );
            } else {
                const cardsHandP1 = matchManager.boardComposition.p1.hand.content;
                return (
                    (cardsHandP1 == undefined || cardsHandP1.length == 0)
                        ? <></>
                        : cardsHandP1.map((cardInstance) => <Card key={cardInstance.uuid} card={cardInstance.card}></Card>)
                );
            }
        }

        function createBoardJSX(): JSX.Element {
            const fightingZones: ZonesNames[] = ["hero", "swordL", "swordR", "shield", "archerL", "archerR", "field"];
            const deckZones: ZonesNames[] = ["deck", "exDeck"];
            const gyZones: ZonesNames[] = ["gy", "exGy", "ban"];
            const handZones: ZonesNames[] = ["hand"];

            let zones: JSX.Element[] = []



            for (const [player, halfBoardZonesConfig] of (Object.entries(matchManager.boardComposition) as [Players, HalfBoardZonesConfig][])) {
                for (const [zoneName, zoneConfig] of (Object.entries(halfBoardZonesConfig) as [ZonesNames, ZoneConfig][])) {
                    let zoneTypeClass: string | undefined = undefined;
                    let hasCard: boolean = false;
                    let hasSeveralCards: boolean = false;
                    let zoneCssVars: CSSProperties & { "--nbCards"?: string } & { "--nbCardsText"?: string } = {};
                    let zoneCardsJSX: JSX.Element[] | undefined = undefined;

                    // Create zoneCardsJSX depending on zone type

                    if (fightingZones.includes(zoneName)) {
                        const fightingZoneConfig = zoneConfig as FightingZoneConfig

                        zoneTypeClass = "isFightingZoneType"
                        hasCard = fightingZoneConfig.content.length > 0;
                        hasSeveralCards = fightingZoneConfig.content.length > 1;
                        if (hasSeveralCards) zoneCssVars["--nbCardsText"] = `"${fightingZoneConfig.content.length}"`;
                        if (hasSeveralCards) zoneCssVars["--nbCards"] = `${fightingZoneConfig.content.length}`;

                        if (hasCard) zoneCardsJSX = (
                            fightingZoneConfig.content
                                .map((cardInstance, i) => <Card key={cardInstance.uuid}
                                    card={cardInstance.card}
                                    zone={zoneName+"Zone"}
                                    cardIndexInZone={hasSeveralCards ? i : undefined}
                                ></Card>)
                        )
                    } else if (gyZones.includes(zoneName)) {
                        const gyZoneConfig = zoneConfig as GyZoneConfig

                        zoneTypeClass = "isGyZoneType"
                        hasCard = gyZoneConfig.content.length > 0;
                        hasSeveralCards = gyZoneConfig.content.length > 1;
                        if (hasSeveralCards) zoneCssVars["--nbCardsText"] = `"${gyZoneConfig.content.length}"`;
                        if (hasSeveralCards) zoneCssVars["--nbCards"] = `${gyZoneConfig.content.length}`;

                        if (hasCard) zoneCardsJSX = (
                            gyZoneConfig.content
                                .map((cardInstance, i) => <Card key={cardInstance.uuid}
                                    card={cardInstance.card}
                                    zone={zoneName+"Zone"}
                                    cardIndexInZone={hasSeveralCards ? i : undefined}
                                ></Card>)
                        )
                    } else if (deckZones.includes(zoneName)) {
                        const deckZoneConfig = zoneConfig as DeckZoneConfig

                        zoneTypeClass = "isDeckZoneType"
                        hasCard = deckZoneConfig.nbCards > 0;
                        hasSeveralCards = deckZoneConfig.nbCards > 1;
                        if (hasSeveralCards) zoneCssVars["--nbCardsText"] = `"${deckZoneConfig.nbCards}"`;
                        if (hasSeveralCards) zoneCssVars["--nbCards"] = `${deckZoneConfig.nbCards}`;

                        if (hasCard) zoneCardsJSX = (
                            [...Array(deckZoneConfig.nbCards)].
                                map((_, i) => <FaceDownCard key={i}
                                    isExtraDeck={deckZoneConfig.isExtraDeck}
                                    zone={zoneName+"Zone"}
                                    cardIndexInZone={hasSeveralCards ? i : undefined}
                                    randomRotate
                                ></FaceDownCard>)
                        )
                    } else if (handZones.includes(zoneName)) {
                        continue;
                    }

                    const classes = (
                        `zone ${player} ${zoneName}`
                        + (zoneTypeClass !== undefined ? ` ${zoneTypeClass}` : "")
                        + (hasCard ? " hasCard" : " hasNoCard")
                        + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                    )
                    const content = (hasCard && zoneCardsJSX !== undefined) ? zoneCardsJSX : zoneConfig.readableName

                    zones.push(<div className={classes} style={zoneCssVars}>{content}</div>)
                }
            }



            return (
                <div className="board">
                    {zones}
                </div>
            )
        }



        const cardsHandP2JSX = createCardsHandJSX("p2");
        const cardsHandP1JSX = createCardsHandJSX("p1");
        const boardJSX = createBoardJSX()



        return (
            <div className="boardContainer">
                <div className="hand p2">{cardsHandP2JSX}</div>

                {boardJSX}

                <div className="hand p1">{cardsHandP1JSX}</div>
            </div>
        );
    }
    ;[];




    // --- Logic ---

    // Init MatchManager

    // Devtool : testPlayersData
    const testPlayersData: Record<Players, PlayerData> = {
        p1: {
            name: "Christian",
            deck: [31, 31, 31, 33, 33, 33, 16, 16, 16, 2, 2, 2, 32, 32, 32, 111, 111, 111, 243, 243, 243, 17, 83, 83, 83, 10, 161, 146, 146, 146,],
            exDeck: [34, 34, 34, 82, 82, 82, 126, 126, 126, 264, 264, 264,]
            // deck: [31, 31],
            // exDeck: [34]
        },
        p2: {
            name: "SadRobot2026",
            deck: [171, 171, 171, 38, 38, 165, 165, 168, 168, 170, 172, 172, 172, 433, 433, 431, 431, 431, 432, 432, 434, 434, 434, 83, 83, 17, 16, 16, 16,],
            exDeck: [169, 169, 169, 500, 500, 500, 175, 127, 173, 173, 173]
            // deck: [16,],
            // exDeck: [169]
        },
    }

    const matchManager = useMemo(() => new MatchManager(testPlayersData.p1, testPlayersData.p2, { consoleLogAllEmits: true, bypassValidatePlayersData: true }), []);   // // useMemo parce qu'on ne veut pas recréer l'instance de MatchManager à chaque re-render
    useSyncExternalStore(matchManager.subscribe, () => matchManager.getObservedVersion());   // Permet de re-render Match à chaque fois qu'une variable de matchManager change

    if (matchManager.matchPhase == "init") matchManager.initMatch();

    // console.log(matchManager.boardComposition)



    // Handle modalCardFullscreen :
    // const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({ isOpen: false, cardId: -1 })

    // Create BoardJSX and its content :
    const boardContainerJSX = createBoardContainerJSX();



    return (
        <div className="Match">
            <div className="adaptiveArea">
                <div className="side left">
                    <div className="cardPreview">
                        <Card card={cards[120]}></Card>
                    </div>
                    <div className="matchActions">
                        <button className="giveUp" onClick={matchManager.giveUp}>Déclarer forfait</button>
                        {matchManager.winner && <button className="exit">Quitter le match</button>}
                    </div>
                </div>

                {boardContainerJSX}

                <div className="side right">
                    <div className="profile p2"></div>
                    <div className="matchLog"></div>
                    <div className="profile p1"></div>
                </div>
            </div>
            {/* {modalCardFullscreen.isOpen && <ModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />} */}
        </div >
    )
}