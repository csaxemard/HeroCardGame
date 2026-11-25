import "./ModalChoseCards.css"
import { useEffect } from "react"
import { cards } from "@/Core/CardGameElements/allCards"
import type { CardInstance } from "@/types/match"
import Card from "../CardGameElements/Card"

interface ModalChoseCards {
    /** - Les cartes a afficher */ cardInstances: CardInstance[],
    /** - Message à afficher sur le modal */ choiceText: string,
    /** - Callback appelé on modal closed */ onModalClosed: () => void,
    /** - Callback appelé quand on clique sur une des cartes.  
     * - Passe en argument l'uuid de la carte */ onCardClicked?: (cardInstanceUuid: string) => void,
}



export default function ModalCardFullscreen({ cardInstances, choiceText, onModalClosed, onCardClicked }: ModalChoseCards) {

    function handleEscape(e: KeyboardEvent) {
        if (e.key !== "Escape") return
        document.removeEventListener("keydown", handleEscape)
        onModalClosed?.()
    }

    function handleClickModal(e: any) {
        if (!(e.target as HTMLElement).closest("img, p")) {
            onModalClosed?.()
        }
    }



    // const cardInstancesBases = cardInstances.map(instance => cards[instance.cardId])

    useEffect(() => {
        document.addEventListener("keydown", handleEscape)
    }, [])



    return (
        <div className="ModalChoseCards" onClick={handleClickModal}>
            <button className="removeModal charAsIcon" title="Fermer (Échap)" onClick={onModalClosed}>⨉</button>
            <p className="choiceText">{choiceText}</p>
            <div className="cardsList coloredScrollbar" >
                {cardInstances.map(cardInstance => (
                    <div key={cardInstance.uuid} className="cardContainer" onClick={() => onCardClicked?.(cardInstance.uuid)}>
                        <Card card={cardInstance.card}></Card>
                    </div>
                    // <img key={card.img + i}  src={card.img.replace("215/", "600/")} alt={card.name} />
                ))}
            </div>
        </div>
    )
}