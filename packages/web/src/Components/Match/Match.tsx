import { useEffect, useMemo, useState, useSyncExternalStore, type JSX } from "react";
import type { PlayerData, Players, CardInstance } from "@/Types/Match";
import "./Match.css"
import MatchManager from "@/Core/Match/matchManager";
import Card from "../CardGameElements/Card";
import ModalCardFullscreen from "./ModalCardFullscreen";
import { useNavigate } from "react-router";
import { MatchLogStore } from "@/Core/Match/matchLogStore";
import { matchEndCauseMsg } from "@/Core/Match/match_constants";
import BoardContainer from "./BoardContainer";
import MatchLog from "./MatchLog";
import ModalChooseCards from "./ModalChooseCards";
import P2_SadRobot2026_Simulator from "./P2_SadRobot2026_Simulator";



type ModalMatchCenter = (
    | { isOpen: true, isHidden: boolean, modalType: "chooseCards", data: {} }
    | { isOpen: true, isHidden: boolean, modalType: "matchEnd", data: {} }
    | { isOpen: false }
)


/**
 * - Crée l'interface de Match
 */
export default function Match() {
    // --- Functions ---

    function cardPreview_onRClickHandler(e: React.MouseEvent) {
        e.preventDefault()
        if (cardPreview?.card.id == undefined) return;

        set_modalCardFullscreen({ isOpen: true, cardId: cardPreview?.card.id })
    }

    function hideModalCardFullscreen() {
        set_modalCardFullscreen({ isOpen: false, cardId: -1 })
    }

    // function hideModalChoseCards() { set_modalChoseCards({ isOpen: false, cardInstances: [], choiceText: "" }) }
    // function showModalChoseCards(cardInstances: CardInstance[], choiceText: string, onCardImgClicked?: (cardInstanceUuid: string) => void) {
    //     set_modalChoseCards({ isOpen: true, cardInstances, choiceText, onCardImgClicked })
    // }
    // function handleModalChoseCardImgClicked(player: Players, uuid: string) {
    //     const result = matchManager.placeNormalHero(player, uuid)
    //     hideModalChoseCards()
    //     if (!result.success) console.log(result.error)
    //     else matchManager.goToNextStep()
    // }


    function createMatchCenterJSX(): JSX.Element {
        function modalChooseCards_onCardChoice(card: CardInstance) {
            matchM.summonCard("p1", card, "hero");
            set_modalMatchCenter({ isOpen: false })
        }

        const decidingFirstPlayerJSX = (
            matchM.matchPhase == "decidingFirstPlayer" &&
            <div className="matchCenter decidingFirstPlayer">
                <p>--- Début du match ---</p>

                {matchM.decidingFirstPlayer_phaseData.step == "miniGame" &&
                    <p className="miniGameText animateSlowBlink">Lancer de pièce...</p>
                }

                {matchM.decidingFirstPlayer_phaseData.step == "waitingDecision" && (
                    matchM.decidingFirstPlayer_phaseData.decider == "p1" ?
                        <>
                            <p>Choisissez le joueur qui commencera la partie</p>
                            <div className="flexHori">
                                <button onClick={() => matchM.setFirstPlayer("p1")}>Moi</button>
                                <button onClick={() => matchM.setFirstPlayer("p2")}>Adversaire</button>
                            </div>
                        </>
                        : <p>Le joueur adverse décide qui commencera la partie<span className="animateSlowBlink">...</span></p>
                )}

                {matchM.decidingFirstPlayer_phaseData.step == "decided" &&
                    <p>{matchM.decidingFirstPlayer_phaseData.firstPlayer == "p1" ? "Vous commencerez en premier" : "L'adversaire commencera en premier"}<span className="animateSlowBlink">...</span></p>
                }
            </div>
        )

        const duelJSX = (
            matchM.matchPhase == "duel" &&
            <>
                {/* {modalChoseCards.isOpen && <ModalChoseCards cards={modalChoseCards.cards} choiceText={modalChoseCards.choiceText} onModalClosed={hideModalCardFullscreen} onCardClicked={modalChoseCards.onCardClicked} />} */}
                {/* {true && <ModalChoseCards cardInstances={modalChoseCards.cards} choiceText={modalChoseCards.choiceText} onModalClosed={hideModalCardFullscreen} onCardClicked={modalChoseCards.onCardClicked} />} */}
                {modalMatchCenter.isOpen && <div className={"matchCenterModal" + (modalMatchCenter.isHidden ? " hidden" : "")}>
                    {
                        (modalMatchCenter.modalType == "chooseCards" &&
                            <ModalChooseCards
                                matchM={matchM}
                                cards={[...matchM.board.p1.exDeck.filter(card => card.card.category == "hero")
                                ].map(card => ({ ...card, isFaceDown: false }))}
                                choiceText={"Choisissez votre héros"}
                                cb_onCardChoice={(card) => { modalChooseCards_onCardChoice(card); }}
                                cb_onCardRClick={(card) => { if (!card.isFaceDown) set_cardPreview(card); }} />
                        )
                        || (modalMatchCenter.modalType == "matchEnd" &&
                            <div
                                className={"modal matchEnd" + (matchM.duel.winner == "p1" ? " p1Won" : "") + (modalMatchCenter.isHidden ? " hideMatchCenterModal" : "")}>
                                <div className="message">
                                    <p>{matchEndCauseMsg[matchM.duel.winner == "p1" ? "win" : "lose"][matchM.duel.defeatCause ?? "cantDraw"]}</p>
                                    <br />
                                    <p>{matchM.duel.winner == "p1" ? "Vous remportez" : "L'adversaire remporte"} la victoire !</p>
                                </div>
                            </div>
                        )
                    }
                </div>}

                <BoardContainer
                    matchM={matchM}
                    cb_onCardRClick={(card) => { if (!card.isFaceDown) set_cardPreview(card) }}
                />
            </>
        )

        return <>
            <div className="matchCenter">
                {matchM.matchPhase == "decidingFirstPlayer" && decidingFirstPlayerJSX}
                {matchM.matchPhase == "duel" && duelJSX}
            </div>
        </>
    }

    function createMatchActionsJSX(): JSX.Element {
        return <div className="matchActions">
            {matchM.matchPhase == "decidingFirstPlayer"
                && <button className="exit" onClick={() => navigate("/")}>Quitter le match</button>
            }
            {matchM.matchPhase == "duel" && (
                <>
                    {(matchM.duel.winner == undefined ?
                        matchM.duel.turn > 0 && <button className="giveUp" onClick={() => matchM.giveUp("p1")}>Déclarer forfait</button>
                        : <button className="exit" onClick={() => navigate("/")}>Quitter le match</button>
                    )}
                    {(modalMatchCenter.isOpen &&
                        <button className="hidematchCenterModal"
                            onClick={() => set_modalMatchCenter(prev => (prev.isOpen ? { ...prev, isHidden: !prev.isHidden } : prev))}
                        >{modalMatchCenter.isHidden ? "Retour au modal" : "Voir le plateau"}</button>
                    )}
                    <button className="enableDebugOptions"
                        onClick={()=> {matchM._options = {...matchM._options, debug: !matchM._options.debug, canAlwaysDraw: !matchM._options.debug, canAlwaysSummon: !matchM._options.debug, canSuummonFromAnywhere: !matchM._options.debug}; matchM._debug_enableDebugOptions(); matchM._emit()}}
                        title="Pioche infinie, Déplacement de cartes libre"
                    >{matchM._options.debug ? "Désactiver" : "Activer"} le mode créatif</button>

                </>)
            }
                <p style={{fontSize: ".8em", textAlign: "center"}}>Faites glisser une carte de votre main à une zone du plateau pour l'y invoquer pendant votre phase de flip</p>
                <p style={{fontSize: ".8em", textAlign: "center"}}>Clic droit sur une carte pour afficher l'aperçu <br /><br /> Clic droit sur l'aperçu pour afficher la carte en plein écran</p>
        </div>
    }



    // --- Hooks ---

    const navigate = useNavigate()

    const [cardPreview, set_cardPreview] = useState<CardInstance | undefined>(undefined)
    // const [modalChoseCard, set_modalChoseCard] = useState<{ isOpen: boolean, cardInstances: CardInstance[], choiceText: string, onCardImgClicked?: (cardInstanceUuid: string) => void, }>({ isOpen: false, cardInstances: [], choiceText: "" })
    const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({ isOpen: false, cardId: -1 })
    const [modalMatchCenter, set_modalMatchCenter] = useState<ModalMatchCenter>({ isOpen: false })

    // create MatchManager

    const testPlayersData: Record<Players, PlayerData> = {   // Devtool : Test player data
        p1: {
            name: "Christian",
            deck: [31, 31, 31, 33, 33, 33, 16, 16, 16, 2, 2, 2, 32, 32, 32, 111, 111, 111, 243, 243, 243, 17, 83, 83, 83, 10, 161, 146, 146, 146,],
            exDeck: [260, 34, 177, 82, 82, 82, 126, 126, 126, 264, 264, 264,]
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
        // {canAlwaysDraw: true, canAlwaysSummon: true},
        // { debug: true, bypassDecideFirstPlayer: true, canAlwaysDraw: true, canAlwaysSummon: true },
        // {},
        {bypassDecideFirstPlayer: true},
        /*
        {
            debug: true, bypassDecideFirstPlayer: true, noAnim: true, canAlwaysDraw: true, canAlwaysSummon: true, customStart: (matchM) => {
                matchM._matchPhase = "duel"

                matchM._duel = {
                    firstPlayer: "p1",
                    currentPlayer: "p1",
                    winner: undefined,
                    defeatCause: undefined,
                    turn: 1,
                    turnPhase: { name: "end", data: {} }
                }

                const newHero = Object.values(matchM._board.p1).flat().find(c => c.card.id == 34)!
                newHero.isFaceDown = false

                const newSword = matchM._board.p1.hand.splice(0, 1)
                matchM._board = {
                    ...matchM.board,
                    p1: {
                        ...matchM.board.p1,
                        hero: newHero ? [newHero] : [],
                        swordR: newSword,
                        exDeck: matchM.board.p1.exDeck.filter(card => card != newHero )
                    },
                }
            },
        },
        /**/
        logStore,
    ), [logStore]);   // // useMemo parce qu'on ne veut pas recréer l'instance de MatchManager à chaque re-render
    useSyncExternalStore(matchM.subscribe, () => matchM.observedVersion);   // Permet de re-render Match à chaque fois qu'une variable de matchM change

    useEffect(() => {
        if (matchM.matchPhase == "init") matchM.initMatch();
        if (matchM.matchPhase == "duel" && matchM.duel.winner != undefined) set_modalMatchCenter({ isOpen: true, isHidden: modalMatchCenter.isOpen && modalMatchCenter.modalType == "matchEnd" ? modalMatchCenter.isHidden : false, modalType: "matchEnd", data: {} });
        else if (matchM.matchPhase == "duel" && matchM.duel.turn != 0 && matchM.duel.currentPlayer == "p1" && matchM.duel.turnPhase.name == "draw" && matchM.board[matchM.duel.currentPlayer].hero.length == 0 && matchM.duel.turnPhase.data.drawsRemaining == 0) set_modalMatchCenter({ isOpen: true, isHidden: modalMatchCenter.isOpen && modalMatchCenter.modalType == "chooseCards" ? modalMatchCenter.isHidden : false, modalType: "chooseCards", data: {} });
    }, [matchM.observedVersion])



    // --- JSX ---

    const matchCenterJSX = createMatchCenterJSX()
    const matchActionsJSX = createMatchActionsJSX()

    return (
        <div className="Match">
            <div className="matchSide left">
                <div className="cardPreview" onContextMenu={cardPreview_onRClickHandler}>
                    {cardPreview == undefined ?
                        <div className="noCard">Aperçu de carte</div>
                        : <Card card={cardPreview.card} appearanceOptions={{ canDescriptionOverflow: true }}></Card>}
                </div>

                {matchActionsJSX}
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

            {modalCardFullscreen.isOpen && <ModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />}

            <P2_SadRobot2026_Simulator matchM={matchM} />
        </div >
    )
}

