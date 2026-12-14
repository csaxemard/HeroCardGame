import "./ModalChooseCards.css"
import { useEffect, useState, type CSSProperties } from "react"
import type { CardInstance } from "@/Types/Match"
import CardContainer from "./CardContainer"
import type MatchManager from "@/Core/Match/matchManager"



/**
 * - Affiche un modal permettant de choisir une carte
 * - Paramètres
 *     - `cards` : Les cartes a afficher
 *     - `choiceText` : Message à afficher sur le modal
 *     - `cb_onCardChoice` : (Default empty fn) Callback appelé quand on choisi une des cartes
 *     - `cb_onCardRClick` : (Default empty fn) Callback appelé quand on clic droit sur une des cartes
 */
export default function ModalChooseCards({ matchM, cards, choiceText, cb_onCardChoice = () => { }, cb_onCardRClick = () => { } }: {
    matchM: MatchManager,
    /** - Les cartes a afficher */ cards: CardInstance[],
    /** - Message à afficher sur le modal */ choiceText: string,
    /** - (Default empty fn) Callback appelé quand on choisi une des cartes
     * - Paramètre : `card: CardInstance` : La carte cliquée
     * - Déjà event.preventDefault()
     */
    cb_onCardChoice?: (card: CardInstance) => void,
    /** - (Default empty fn) Callback appelé quand on clic droit sur une des cartes
     * - Paramètre : `card: CardInstance` : La carte cliquée
     * - Déjà event.preventDefault()
     */
    cb_onCardRClick?: (card: CardInstance) => void,
}) {
    async function onCardClick(e: React.MouseEvent, card: CardInstance) {
        e.preventDefault()
        set_chosenCard(card)

        matchM.justChoseCard = true
    }
    function onCardRClick(e: React.MouseEvent, card: CardInstance) {
        e.preventDefault()
        cb_onCardRClick(card)
    }

    const [chosenCard, set_chosenCard] = useState<CardInstance | undefined>(undefined)

    useEffect(() => {
        if (!chosenCard) return
        cb_onCardChoice(chosenCard)
    }, [chosenCard])


    return (
        <div className="ModalChooseCards animateFadeInDownward">
            <p className="choiceText">{choiceText}</p>

            <div className="cardsList styledScrollbar" style={{ "--cardsWidth": cards.length <= 3 ? "30%" : "22%" } as CSSProperties} >
                {chosenCard == undefined &&
                    cards.map(cardInstance => (
                        <div key={cardInstance.uuid} className="cardContainer"
                            onClick={(e) => onCardClick(e, cardInstance)}
                            onContextMenu={(e) => onCardRClick(e, cardInstance)}
                        >
                            <CardContainer matchM={matchM} cardUuid={cardInstance.uuid} zone="modalChooseCards" cardProps={{ card: cardInstance.card, isFaceDown: cardInstance.isFaceDown }} />
                        </div>
                    ))

                }
            </div>
        </div>
    )
}