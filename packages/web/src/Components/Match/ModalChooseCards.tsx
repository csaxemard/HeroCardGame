import "./ModalChooseCards.css"
import { type CSSProperties } from "react"
import type { CardInstance } from "@/Types/Match"
import Card from "../CardGameElements/Card"



/**
 * - Affiche un modal permettant de choisir une carte
 * - Paramètres
 *     - `cards` : Les cartes a afficher
 *     - `choiceText` : Message à afficher sur le modal
 *     - `cb_onCardChoice` : (Default empty fn) Callback appelé quand on choisi une des cartes
 *     - `cb_onCardRClick` : (Default empty fn) Callback appelé quand on clic droit sur une des cartes
 */
export default function ModalChooseCards({ cards, choiceText, cb_onCardChoice = () => { }, cb_onCardRClick = () => { } }: {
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
    function onCardClick(e: React.MouseEvent, card: CardInstance) {
        e.preventDefault()
        cb_onCardChoice(card)
    }
    function onCardRClick(e: React.MouseEvent, card: CardInstance) {
        e.preventDefault()
        cb_onCardRClick(card)
    }

    return (
        <div className="ModalChooseCards animateFadeInDownward">
            <p className="choiceText">{choiceText}</p>

            <div className="cardsList styledScrollbar" style={{ "--cardsWidth": cards.length <= 3 ? "30%" : "22%" } as CSSProperties} >
                {cards.map(cardInstance => (
                    <div key={cardInstance.uuid} className="cardContainer"
                        onClick={(e) => onCardClick(e, cardInstance)}
                        onContextMenu={(e) => onCardRClick(e, cardInstance)}
                    >
                        <Card card={cardInstance.card} isFaceDown={cardInstance.isFaceDown}></Card>
                    </div>
                ))}
            </div>
        </div>
    )
}