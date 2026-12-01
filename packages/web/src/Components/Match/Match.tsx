import { useMemo, useSyncExternalStore, type CSSProperties, type JSX } from "react";
import type { HalfBoardZonesConfig, PlayerData, Players, ZonesNames, ZoneConfig, CardInstance } from "@/types/match";
import "./Match.css"
import MatchManager from "@/Core/Match/matchManager";
import Card, { type CardProps } from "../CardGameElements/Card";
import { cards } from "@/Core/CardGameElements/allCards";



export default function Match() {
    // --- Functions ---

    // About modalCardFullscreen
    // function hideModalCardFullscreen() { set_modalCardFullscreen({ isOpen: false, cardId: -1 }) }

    function createBoardContainerJSX(): JSX.Element {
        function createCardContainerJSX(
            cardInstance: CardInstance,
            /** - Les props à passer au composant Card */ cardProps: Omit<CardProps, "card">,
            /** - (default false) */ needKey?: boolean
        ): JSX.Element {
            needKey = needKey == undefined ? false : needKey

            return (
                <div className="cardContainer" key={needKey ? cardInstance.uuid : undefined}>
                    <Card card={cardInstance.card} {...cardProps}></Card>
                </div>
            )
        }

        function createCardsHandJSX(player: Players): JSX.Element | JSX.Element[] {
            const handContent = matchManager.boardComposition[player].hand.content;

            return (handContent.length == 0 ?
                <></> :
                handContent.map((cardInstance) =>
                    createCardContainerJSX(cardInstance, { isFaceDown: true }, true)
                )
            );
        }

        function createBoardJSX(): JSX.Element {
            let zonesJSX: JSX.Element[] = []

            for (const [player, halfBoardZonesConfig] of (Object.entries(matchManager.boardComposition) as [Players, HalfBoardZonesConfig][])) {
                for (const [zoneName, zoneConfig] of (Object.entries(halfBoardZonesConfig) as [ZonesNames, ZoneConfig][])) {
                    if (zoneName == "hand") continue;

                    const hasCard: boolean = zoneConfig.content.length > 0;
                    const hasSeveralCards: boolean = zoneConfig.content.length > 1;

                    const classes = (
                        `zone ${player} ${zoneName}`
                        + (hasCard ? " hasCard" : " hasNoCard")
                        + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                    )

                    const styles = hasSeveralCards ? {
                        "--nbCards": `${zoneConfig.content.length}`,
                        "--nbCardsText": `"${zoneConfig.content.length}"`,
                    } as CSSProperties : {}

                    const content: JSX.Element[] | string = (hasCard ?
                        zoneConfig.content.map((cardInstance) => (
                            createCardContainerJSX(cardInstance, { isFaceDown: true }, true)
                        )) : zoneConfig.readableName
                    );

                    zonesJSX.push(<div className={classes} style={styles}>{content}</div>)
                }
            }

            return (
                <div className="board">
                    {zonesJSX}
                </div>
            )
        }



        return (
            <div className="boardContainer">
                <div className="hand p2">{createCardsHandJSX("p2")}</div>

                {createBoardJSX()}

                <div className="hand p1">{createCardsHandJSX("p1")}</div>
            </div>
        );
    }




    // --- Logic ---

    // Init MatchManager

    // Devtool : testPlayersData
    const testPlayersData: Record<Players, PlayerData> = {
        p1: {
            name: "Christian",
            // deck: [31, 31, 31, 33, 33, 33, 16, 16, 16, 2, 2, 2, 32, 32, 32, 111, 111, 111, 243, 243, 243, 17, 83, 83, 83, 10, 161, 146, 146, 146,],
            // exDeck: [34, 34, 34, 82, 82, 82, 126, 126, 126, 264, 264, 264,]
            deck: [31, 31],
            exDeck: [34]
        },
        p2: {
            name: "SadRobot2026",
            // deck: [171, 171, 171, 38, 38, 165, 165, 168, 168, 170, 172, 172, 172, 433, 433, 431, 431, 431, 432, 432, 434, 434, 434, 83, 83, 17, 16, 16, 16,],
            // exDeck: [169, 169, 169, 500, 500, 500, 175, 127, 173, 173, 173]
            deck: [16,],
            exDeck: [169]
        },
    }

    const matchManager = useMemo(() => new MatchManager(testPlayersData.p1, testPlayersData.p2, { consoleLogAllEmits: true, bypassValidatePlayersData: true }), []);   // // useMemo parce qu'on ne veut pas recréer l'instance de MatchManager à chaque re-render
    useSyncExternalStore(matchManager.subscribe, () => matchManager.getObservedVersion());   // Permet de re-render Match à chaque fois qu'une variable de matchManager change

    if (matchManager.matchPhase == "init") matchManager.initMatch();

    // console.log(matchManager.boardComposition)



    // Handle modalCardFullscreen :
    // const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({isOpen: false, cardId: -1 })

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