import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type JSX } from "react";
import type { HalfBoardZonesConfig, PlayerData, Players, ZonesNames, ZoneConfig, CardInstance, Message } from "@/types/match";
import "./Match.css"
import MatchManager from "@/Core/Match/matchManager";
import Card, { type CardProps } from "../CardGameElements/Card";
import ModalCardFullscreen from "./ModalCardFullscreen";
import { useNavigate } from "react-router";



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
                noHeroLeft: "Vous avez vaincu les 3 héros de l'adversaire",
                cantDraw: "L'adversaire n'a plus de carte à piocher",
                gaveUp: "L'adversaire a abandonnné",
            },
            lose: {
                noHeroLeft: "Vos 3 héros ont été vaincus",
                cantDraw: "Vous n'avez plus de carte à piocher",
                gaveUp: "Vous avez abandonné",
            },
        }

        const decidingFirstPlayerJSX = (
            matchManager.matchPhase.name == "decidingFirstPlayer" &&
            <div className="matchCenter decidingFirstPlayer">
                <p>--- Début du match ---</p>

                {matchManager.matchPhase.data.step == "miniGame" &&
                    <p className="miniGameText animateSlowBlink">Lancer de pièce...</p>
                }

                {matchManager.matchPhase.data.step == "waitingDecision" && (
                    matchManager.matchPhase.data.decider == "p1" ?
                        <>
                            <p>Choisissez le joueur qui commencera la partie</p>
                            <div className="flexHori">
                                <button onClick={() => matchManager.setFirstPlayer("p1")}>Moi</button>
                                <button onClick={() => matchManager.setFirstPlayer("p2")}>Adversaire</button>
                            </div>
                        </>
                        : <p>Le joueur adverse décide qui commencera la partie<span className="animateSlowBlink">...</span></p>
                )}

                {matchManager.matchPhase.data.step == "decided" &&
                    <p>{matchManager.matchPhase.data.firstPlayer == "p1" ? "Vous commencerez en premier" : "L'adversaire commencera en premier"}<span className="animateSlowBlink">...</span></p>
                }
            </div>
        )
        const duelJSX = (
            matchManager.matchPhase.name == "duel" &&
            <>
                {matchManager.matchPhase.data.winner !== undefined &&
                    <div
                        className={"modal matchEnd" + (matchManager.matchPhase.data.winner == "p1" ? " p1Won" : "") + (hideModalMatchEnd ? " hideModalMatchEnd" : "")}>
                        {!hideModalMatchEnd &&
                            <div className="message">
                                <p>{
                                    matchEndCauseMsg
                                    [matchManager.matchPhase.data.winner == "p1" ? "win" : "lose"]
                                    [matchManager.matchPhase.data.defeatCause ?? "cantDraw"]}
                                </p>
                                <br />
                                <p>
                                    {matchManager.matchPhase.data.winner == "p1" ?
                                        "Vous remportez" : "L'adversaire remporte"
                                    } la victoire !
                                </p>
                            </div>
                        }
                    </div>
                }

                < BoardContainer matchManager={matchManager}
                    cardContainer_callbackOnContextMenu={cardContainer_onContextMenuHandler} />
            </>
        )



        return <>
            <div className="matchCenter">
                {matchManager.matchPhase.name == "decidingFirstPlayer" && decidingFirstPlayerJSX}
                {matchManager.matchPhase.name == "duel" && duelJSX}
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

    const matchManager = useMemo(() => new MatchManager(testPlayersData.p1, testPlayersData.p2,
        // { debug: true, bypassDecideFirstPlayer: true }
    ), []);   // // useMemo parce qu'on ne veut pas recréer l'instance de MatchManager à chaque re-render
    useSyncExternalStore(matchManager.subscribe, () => matchManager.getObservedVersion());   // Permet de re-render Match à chaque fois qu'une variable de matchManager change

    // Init match
    useEffect(() => {
        if (matchManager.matchPhase.name == "init") matchManager.initMatch();
    }, [matchManager])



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
                        {matchManager.matchPhase.name == "decidingFirstPlayer"
                            && <button className="exit" onClick={() => navigate("/")}>Quitter le match</button>
                        }

                        {matchManager.matchPhase.name == "duel"
                            && (matchManager.matchPhase.data.winner == undefined ?
                                <button className="giveUp" onClick={matchManager.giveUp}>Déclarer forfait</button>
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
                        <span className="name">{matchManager.playersData.p2.name}</span>
                        <div className="profileIcon charAsIcon">👑</div>
                    </div>

                    <MatchLog />
                    
                    <div className="profile p1">
                        <span className="name">{matchManager.playersData.p1.name}</span>
                        <div className="profileIcon charAsIcon">🦆</div>
                    </div>
                </div>
            </div>

            {modalCardFullscreen.isOpen && <ModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />}
        </div >
    )
}


/**
 * - Crée le plateau du match, avec le contenu de boardComposition (tiré du matchManager)
 */
function BoardContainer({ matchManager, /** default empy function */ cardContainer_callbackOnContextMenu = () => { } }: { matchManager: MatchManager, cardContainer_callbackOnContextMenu: ((e: React.MouseEvent, cardInstance: CardInstance) => void) }) {
    function zone_onDropHandler(player: Players, zone: ZonesNames) {
        if (draggedCard == undefined) return;

        const cardLocation = matchManager.cardInstancesLocations.get(draggedCard)
        if (cardLocation == undefined) return;

        const cardInstance = matchManager.getCardInstanceByUuid(draggedCard)
        if (cardInstance == undefined) return;

        matchManager.moveCardBetweenZones_emits(cardLocation.player, cardLocation.zone, player, zone, cardInstance)
    }

    function createHandJSX(player: Players): JSX.Element {
        const handContent = matchManager.boardComposition[player].hand.content;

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

        for (const [player, halfBoardZonesConfig] of (Object.entries(matchManager.boardComposition) as [Players, HalfBoardZonesConfig][])) {
            for (const [zoneName, zoneConfig] of (Object.entries(halfBoardZonesConfig) as [ZonesNames, ZoneConfig][])) {
                if (zoneName == "hand") continue;

                // Clamp le nombre de cartes à afficher si deck zone
                const zoneContent = ["deck", "exDeck"].includes(zoneName) ? zoneConfig.content.filter((_, index) => index < 7) : zoneConfig.content

                const hasCard: boolean = zoneConfig.content.length > 0;
                const hasSeveralCards: boolean = zoneConfig.content.length > 1;
                const dataNbCards = hasCard ? zoneConfig.content.length : undefined    // data retourne un str, pour le content du before
                const enableRandomRotate = ["deck", "exDeck"].includes(zoneName)

                const classes = (
                    `zone ${player} ${zoneName}`
                    + (hasCard ? " hasCard" : " hasNoCard")
                    + (hasCard && hasSeveralCards ? " hasSeveralCards" : "")
                )

                const styles = hasCard ? { "--nbCards": `${zoneConfig.content.length}`, } as CSSProperties : {}

                const contentJSX: JSX.Element[] | string = (hasCard ?
                    zoneContent.map((cardInstance, index) => (
                        <CardContainer key={cardInstance.uuid}
                            cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }}
                            indexInZone={hasSeveralCards ? index : undefined}
                            randomRotate={enableRandomRotate}
                            callbackOnDragStart={() => set_draggedCard(cardInstance.uuid)}
                            callbackOnDragEnd={() => set_draggedCard(undefined)}
                            callbackOnContextMenu={(e) => cardContainer_callbackOnContextMenu(e, cardInstance)}
                        />
                    )) : zoneConfig.readableName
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



// Variable stockée en dehors du composant (global au module). Permet d'exposer une fonction que d'autres fichiers peuvent appeler
let addMatchLog_internal: ((text: string, isCentered?: boolean) => void) | null = null;

// Fonction wrapper exportée, qui appelle addMatchLog_internal
/**
 * Ajoute text à la MatchLog si elle existe
 */
export const addMatchLog = (text: string, isCentered: boolean = false) => {
    if (addMatchLog_internal) {
        addMatchLog_internal(text, isCentered ?? false); // appelle la vraie fonction qui modifie le state
    } else {
        console.warn("MatchLog non montée, message ignoré :", text);
    }
};



/**
 * --- Exemple d'utilisation dans un composant ---
 * ```
 * import MatchLog, { addMatchLog } from "@/Components/Game/MatchLog";
 * import { useEffect } from "react";
 * 
 * export default function Debug() {
 *     useEffect(() => {
 *         (window as any).a = addMatchLog
 *         addMatchLog("Début de la partie...");
 *         addMatchLog("Le joueur a choisi l'épée");
 *         addMatchLog("Monstre vaincu !");
 *     }, [])
 * 
 *     return (
 *         <div>
 *             <MatchLog />
 *         </div>
 *     )
 * }
 * ```
 */
function MatchLog() {
    const [messages, setMessages] = useState<Message[]>([]);   // messages: tableau des messages affichés;   setMessages: modifie le state et déclenche le re-render

    const nextIdRef = useRef(0);   // Ref qui persiste entre les rendus sans déclencher de re-render.   nextIdRef.current donne l'ID unique pour le prochain message
    const scrollContainerRef = useRef<HTMLDivElement>(null);   // Ref pour accéder directement au DOM du conteneur scrollable

    useEffect(() => {
        // On remplit addMatchLog_internal qui est externe avec une fonction qui modifie le state
        addMatchLog_internal = (text: string, isCentered: boolean = false) => {
            setMessages(prev => [...prev, { id: nextIdRef.current++, text, isCentered }]);
        };

        return () => {   // Le return contient un callback exécuté quand le composant est démonté
            addMatchLog_internal = null; // Évite les appels sur un composant disparu
        };
    }, []);    // S'exécute une seule fois au premier render du composant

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