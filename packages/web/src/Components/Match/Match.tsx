import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type JSX } from "react";
import type { HalfBoardZones, PlayerData, Players, ZonesNames, ZoneContent, CardInstance, ZonesReadableNames } from "@/types/match";
import "./Match.css"
import MatchManager from "@/Core/Match/matchManager";
import Card, { type CardProps } from "../CardGameElements/Card";
import ModalCardFullscreen from "./ModalCardFullscreen";
import { useNavigate } from "react-router";
import { MatchLogStore } from "@/Core/Match/matchLogStore";



/**
 * - Crée l'interface de Match
 */
export default function Match() {
    // --- Functions ---

    function cardContainer_onContextMenuHandler(e: React.MouseEvent, cardInstance: CardInstance) {
        e.preventDefault()
        if (cardInstance.isFaceDown) return;
        set_cardPreview(cardInstance)
    }

    function cardPreview_onContextMenuHandler(e: React.MouseEvent) {
        e.preventDefault()
        if (cardPreview?.card.id == undefined) return;

        console.log({ cardPreviewcardid: cardPreview?.card.id })

        set_modalCardFullscreen({ isOpen: true, cardId: cardPreview?.card.id })
    }

    function hideModalCardFullscreen() { set_modalCardFullscreen({ isOpen: false, cardId: -1 }) }

    function createMatchCenterJSX(): JSX.Element {
        const matchEndCauseMsg: Record<"win" | "lose", Record<"noHeroLeft" | "cantDraw" | "gaveUp", string>> = {
            win: {
                noHeroLeft: "Vous avez vaincu les 3 héros de l'adversaire.",
                cantDraw: "L'adversaire n'a plus de carte à piocher.",
                gaveUp: "L'adversaire a abandonnné.",
            },
            lose: {
                noHeroLeft: "Vos 3 héros ont été vaincus.",
                cantDraw: "Vous n'avez plus de carte à piocher.",
                gaveUp: "Vous avez abandonné.",
            },
        }

        const decidingFirstPlayerJSX = (
            matchM.matchPhase.name == "decidingFirstPlayer" &&
            <div className="matchCenter decidingFirstPlayer">
                <p>--- Début du match ---</p>

                {matchM.matchPhase.data.step == "miniGame" &&
                    <p className="miniGameText animateSlowBlink">Lancer de pièce...</p>
                }

                {matchM.matchPhase.data.step == "waitingDecision" && (
                    matchM.matchPhase.data.decider == "p1" ?
                        <>
                            <p>Choisissez le joueur qui commencera la partie</p>
                            <div className="flexHori">
                                <button onClick={() => matchM.setFirstPlayer("p1")}>Moi</button>
                                <button onClick={() => matchM.setFirstPlayer("p2")}>Adversaire</button>
                            </div>
                        </>
                        : <p>Le joueur adverse décide qui commencera la partie<span className="animateSlowBlink">...</span></p>
                )}

                {matchM.matchPhase.data.step == "decided" &&
                    <p>{matchM.matchPhase.data.firstPlayer == "p1" ? "Vous commencerez en premier" : "L'adversaire commencera en premier"}<span className="animateSlowBlink">...</span></p>
                }
            </div>
        )
        const duelJSX = (
            matchM.matchPhase.name == "duel" &&
            <>
                {matchM.matchPhase.data.winner !== undefined &&
                    <div
                        className={"modal matchEnd" + (matchM.matchPhase.data.winner == "p1" ? " p1Won" : "") + (hideModalMatchEnd ? " hideModalMatchEnd" : "")}>
                        {!hideModalMatchEnd &&
                            <div className="message">
                                <p>{
                                    matchEndCauseMsg
                                    [matchM.matchPhase.data.winner == "p1" ? "win" : "lose"]
                                    [matchM.matchPhase.data.defeatCause ?? "cantDraw"]}
                                </p>
                                <br />
                                <p>
                                    {matchM.matchPhase.data.winner == "p1" ?
                                        "Vous remportez" : "L'adversaire remporte"
                                    } la victoire !
                                </p>
                            </div>
                        }
                    </div>
                }

                < BoardContainer matchM={matchM}
                    cardContainer_callbackOnContextMenu={cardContainer_onContextMenuHandler} />
            </>
        )



        return <>
            <div className="matchCenter">
                {matchM.matchPhase.name == "decidingFirstPlayer" && decidingFirstPlayerJSX}
                {matchM.matchPhase.name == "duel" && duelJSX}
            </div>
        </>
    }



    // --- Hooks ---

    const navigate = useNavigate()

    const [cardPreview, set_cardPreview] = useState<CardInstance | undefined>(undefined)
    const [hideModalMatchEnd, set_hideModalMatchEnd] = useState(false)
    const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({ isOpen: false, cardId: -1 })


    // create MatchManager

    const testPlayersData: Record<Players, PlayerData> = {   // Devtool : Test player data
        p1: {
            name: "Christian",
            deck: [31, 31, 31, 33, 33, 33, 16, 16, 16, 2, 2, 2, 32, 32, 32, 111, 111, 111, 243, 243, 243, 17, 83, 83, 83, 10, 161, 146, 146, 146,],
            exDeck: [34, 34, 34, 82, 82, 82, 126, 126, 126, 264, 264, 264,]
            // deck: [31, 31],
            // exDeck: [34]
        },
        p2: {
            name: "SadRobot2026",
            deck: [171, 171, 171, 38, 38, 165, 165, 168, 168, 170, 172, 172, 172, 433, 433, 431, 431, 431, 432, 432, 434, 434, 434, 83, 83, 17, 17, 16, 16, 16,],
            exDeck: [169, 169, 169, 500, 500, 500, 175, 127, 173, 173, 173]
            // deck: [16,],
            // exDeck: [169]
        },
    }

    const logStore = useMemo(() => new MatchLogStore(), []);

    const matchM = useMemo(() => new MatchManager(
        testPlayersData.p1, testPlayersData.p2,
        { debug: true, bypassDecideFirstPlayer: true },
        logStore,
    ), [logStore]);   // // useMemo parce qu'on ne veut pas recréer l'instance de MatchManager à chaque re-render
    useSyncExternalStore(matchM.subscribe, () => matchM.getObservedVersion());   // Permet de re-render Match à chaque fois qu'une variable de matchM change

    // Init match
    useEffect(() => {
        if (matchM.matchPhase.name == "init") matchM.initMatch();
    }, [matchM])




    // --- JSX ---

    const matchCenterJSX = createMatchCenterJSX()



    return (
        <div className="Match">
            <div className="adaptiveArea">
                <div className="matchSide left">
                    <div className="cardPreview" onContextMenu={cardPreview_onContextMenuHandler}>
                        {cardPreview == undefined ? <div className="noCard">Aperçu de carte</div> : <Card card={cardPreview.card} appearanceOptions={{ canDescriptionOverflow: true }}></Card>}
                    </div>

                    <div className="matchActions">
                        {matchM.matchPhase.name == "decidingFirstPlayer"
                            && <button className="exit" onClick={() => navigate("/")}>Quitter le match</button>
                        }

                        {matchM.matchPhase.name == "duel"
                            && (matchM.matchPhase.data.winner == undefined ?
                                <button className="giveUp" onClick={() => matchM.giveUp("p1")}>Déclarer forfait</button>
                                :
                                <>
                                    <button className="hidematchEndModal" onClick={() => set_hideModalMatchEnd(!hideModalMatchEnd)}>Voir / cacher le plateau</button>
                                    <button className="exit" onClick={() => navigate("/")}>Quitter le match</button>
                                </>
                            )
                        }
                    </div>
                </div>

                {matchCenterJSX}

                <div className="matchSide right">
                    <div className="profile p2">
                        <span className="name">{matchM.playersData.p2.name}</span>
                        <div className="profileIcon charAsIcon">👑</div>
                    </div>

                    <MatchLog store={logStore} />

                    <div className="profile p1">
                        <span className="name">{matchM.playersData.p1.name}</span>
                        <div className="profileIcon charAsIcon">🦆</div>
                    </div>
                </div>
            </div>

            {modalCardFullscreen.isOpen && <ModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />}
        </div >
    )
}


/**
 * - Crée le plateau du match, avec le contenu de board (tiré du matchM)
 */
function BoardContainer({
    matchM,
      /** - (Default empy function) */ cardContainer_callbackOnContextMenu = () => { }
}: {
    matchM: MatchManager,
    cardContainer_callbackOnContextMenu: ((e: React.MouseEvent, cardInstance: CardInstance) => void)
}) {
    // Functions

    function zone_onDropHandler(player: Players, zone: ZonesNames) {
        if (draggedCard == undefined) return;

        const cardLocation = matchM.cardsLocations.get(draggedCard)
        if (cardLocation == undefined) return;

        const cardInstance = matchM.getCardInstanceByUuid(draggedCard)
        if (cardInstance == undefined) return;

        // matchM.moveCardBetweenZones_emits(cardLocation.player, cardLocation.zone, player, zone, cardInstance)
    }

    function zone_onClickHandler(player: Players, zone: ZonesNames) {
        const canDraw = (
            zone == "deck"
            && matchM.matchPhase.name == "duel"
            && matchM.matchPhase.data.turnPhase.name == "draw"
        )
        if (canDraw) {
            matchM.drawCard(player)
        }
    }

    function createHandJSX(player: Players): JSX.Element {
        const handContent = matchM.board[player].hand;

        const handContentJSX = (handContent.length == 0 ?
            <></>
            : handContent.map((cardInstance) =>
                <CardContainer key={cardInstance.uuid} cardProps={cardInstance}
                    callbackOnDragStart={() => set_draggedCard(cardInstance.uuid)}
                    callbackOnDragEnd={() => set_draggedCard(undefined)}
                    callbackOnContextMenu={(e) => cardContainer_callbackOnContextMenu(e, cardInstance)}
                />
            )
        );

        return (
            <div className={`hand ${player}`}
                onDragOver={e => e.preventDefault()}
                onDrop={() => zone_onDropHandler(player, "hand")}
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

        for (const [player, HalfBoardZones] of (Object.entries(matchM.board) as [Players, HalfBoardZones][])) {
            for (const [zoneName, zoneContent] of (Object.entries(HalfBoardZones) as [ZonesNames, ZoneContent][])) {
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
                            callbackOnDragStart={() => set_draggedCard(cardInstance.uuid)}
                            callbackOnDragEnd={() => set_draggedCard(undefined)}
                            callbackOnContextMenu={(e) => cardContainer_callbackOnContextMenu(e, cardInstance)}
                        />
                    )) : zonesReadableNames[zoneName]
                );

                zonesJSX.push(
                    <div key={`${player}-${zoneName}`} className={classes} style={styles}
                        data-nb-cards={dataNbCards}
                        onDragOver={e => e.preventDefault()}
                        onDrop={() => zone_onDropHandler(player, zoneName)}
                    >{contentJSX}</div>
                )
            }
        }

        return (
            <div className="board">
                {zonesJSX}
            </div>
        )
    }


    const [draggedCard, set_draggedCard] = useState<string | undefined>()



    return (
        <div className="BoardContainer">
            {createHandJSX("p2")}

            {createBoardJSX()}

            {createHandJSX("p1")}
        </div>
    );
}



/**
 * - Wrapper pour Card, permet de styliser le composant sans lui passer plein de props ou de styles
 */
function CardContainer({
    cardProps,
    indexInZone,
    randomRotate = false,
    callbackOnDragStart = () => { },
    callbackOnDragEnd = () => { },
    callbackOnContextMenu = () => { },
}: {
    /** - Les props à drill au composant Card */ cardProps: CardProps,
    /** - Permet de donner un style différent si zone hasSeveralCards */ indexInZone?: number | undefined,
    /** - (default false) Ajoute une légère rotation au CardContainer, pour plus de naturel */ randomRotate?: boolean,
    /** - (default empty callback) callback exécuté quand cardContainer onDragStart */ callbackOnDragStart?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onDragEnd */ callbackOnDragEnd?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onContextMenu */ callbackOnContextMenu?: (event: React.MouseEvent) => void,
}) {
    // randomRotate (uses hook)
    const randomRotateMinMax = 5
    const randomRotateCssVars = useMemo(() => (
        randomRotate ?
            { "--randomRotate": Math.floor(Math.random() * (randomRotateMinMax - -randomRotateMinMax + 1)) + -randomRotateMinMax + "deg" } as CSSProperties
            : {}
    ), [randomRotate]);

    return (
        <div
            className={"CardContainer" + (randomRotate ? " randomRotate" : "")}
            style={{ ...randomRotateCssVars, "--indexInZone": indexInZone } as CSSProperties}
            draggable
            onDragStart={callbackOnDragStart}
            onDragEnd={callbackOnDragEnd}
            onContextMenu={callbackOnContextMenu}
        >
            <Card {...cardProps}></Card>
        </div >
    )
}


/**
 * - Affiche l'historique des messages du match.
 * - Lit les messages depuis un `MatchLogStore` via `useSyncExternalStore` : Seuls MatchLog re-render, pas Board.
 * - Scroll automatiquement vers le bas à chaque nouveau message.
 *
 * #### Props
 * - `store` : store observable contenant les messages (`subscribe`, `getSnapshot`, `add`)
 *
 * #### Usage
 * ```tsx
 * const logStore = useMemo(() => new MatchLogStore(), []);
 * <MatchLog store={logStore} />
 * ```
 */
function MatchLog({ store }: { store: MatchLogStore }) {
    const messages = useSyncExternalStore(store.subscribe, store.getSnapshot);
    const scrollContainerRef = useRef<HTMLDivElement>(null);   // Ref pour accéder directement au DOM du conteneur scrollable

    useEffect(() => {
        if (scrollContainerRef.current) {
            // scrollContainerRef.current.scrollTop = 0; // Force le scroll tout en haut
            scrollContainerRef.current.scrollTo(0, scrollContainerRef.current.scrollHeight); // Force le scroll tout en bas
        }
    }, [messages]);

    return (
        <div className="MatchLog">
            <div className="log-header">Historique</div>

            <div className="messages" ref={scrollContainerRef}>
                {messages.map(msg => (
                    <div key={msg.id} className={"message animatefadeInDownward" + (msg.isCentered ? " textCentered" : "")}>
                        {msg.text}
                    </div>
                ))}
            </div>
        </div >
    );
}
