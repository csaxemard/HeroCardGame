import { useEffect } from "react"
import "./../GameElements/ModalCardFullscreen.css"
import { prototypeCards } from "./AllPrototypeCards"
import type { PrototypeCard_Type } from "./prototypeMatchStuffTypes"
import PrototypeCard from "./PrototypeCard"



interface PrototypeModalCardFullscreenProps {
    /** L'id de la carte a afficher */ cardId: number,
    /** - Callback appelé on modal closed */ onModalClosed: () => void,
}



export default function PrototypeModalCardFullscreen({ cardId, onModalClosed }: PrototypeModalCardFullscreenProps) {

    function handleEscape(e: KeyboardEvent) {
        if (e.key !== "Escape") return
        document.removeEventListener("keydown", handleEscape)
        onModalClosed?.()
    }

    function handleClickModal(e: any) {
        if (!(e.target as HTMLElement).closest(".PrototypeCard")) {
            onModalClosed?.()
        }
    }



    const card: PrototypeCard_Type = prototypeCards[cardId]

    // Handle escape
    useEffect(() => {
        document.addEventListener("keydown", handleEscape)
    }, [])



    return (
        <div className="ModalCardFullscreen modal" onClick={handleClickModal}>
            <button className="removeModal charAsIcon" title="Fermer le modal (Échap)" onClick={onModalClosed}>⨉</button>
            <PrototypeCard card={card} />
        </div>
    )
}