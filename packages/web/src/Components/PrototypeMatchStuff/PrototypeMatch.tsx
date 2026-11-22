import { useEffect, useState } from "react";
import PrototypeModalCardFullscreen from "./PrototypeModalCardFullscreen";
import { prototypeCards } from "./AllPrototypeCards";

export default function PrototypeMatch() {
    // --- Functions ---

    // About modalCardFullscreen
    function hideModalCardFullscreen() { set_modalCardFullscreen({ isOpen: false, cardId: -1 }) }
    
    

    // Handle modalCardFullscreen
    const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({ isOpen: false, cardId: -1 })



    return (
        <div className="Match">
            {modalCardFullscreen.isOpen && <PrototypeModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />}
        </div>
    )
}