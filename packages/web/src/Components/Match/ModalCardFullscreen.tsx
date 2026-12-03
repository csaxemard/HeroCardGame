import { useEffect } from "react"
import "./ModalCardFullscreen.css"
import { cards } from "@/Core/CardGameElements/allCards"
import type { Card_Type } from "@/types/cardGameElements"
import Card from "@/Components/CardGameElements/Card"



interface ModalCardFullscreenProps {
    /** L'id de la carte a afficher */ cardId: number,
    /** - Callback appelé on modal closed */ onModalClosed: () => void,
}



export default function ModalCardFullscreen({ cardId, onModalClosed }: ModalCardFullscreenProps) {

    function handleEscape(e: KeyboardEvent) {
        if (e.key !== "Escape") return
        document.removeEventListener("keydown", handleEscape)
        onModalClosed?.()
    }

    function handleClickModal(e: any) {
        if (!(e.target as HTMLElement).closest(".Card")) {
            onModalClosed?.()
        }
    }



    const card: Card_Type = cards[cardId]

    // Handle escape
    useEffect(() => {
        document.addEventListener("keydown", handleEscape)
    }, [])



    return (
        <div className="ModalCardFullscreen modal" onClick={handleClickModal}>
            <button className="removeModal charAsIcon" title="Fermer le modal (Échap)" onClick={onModalClosed}>⨉</button>
            <Card card={card} appearanceOptions={{showTechnicalMetadata: true, canDescriptionOverflow: true}} />
        </div>
    )
}