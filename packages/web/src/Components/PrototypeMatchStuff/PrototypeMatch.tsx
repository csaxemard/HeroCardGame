import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PrototypeModalCardFullscreen from "./PrototypeModalCardFullscreen";
import "./PrototypeMatch.css"



type PlayerType = "opponent" | "player";

type ZonesNames = "hero" | "swordL" | "swordR" | "shield" | "archerL" | "archerR" | "field" | "deck" | "extraDeck" | "graveyard" | "extraGraveyard" | "banished";

interface ZoneConfig {
    readableName: string;
    gridRowStart?: number;
    gridColStart?: number;
    isDisabled?: boolean;
    isDeck?: boolean;
    isGraveyard?: boolean;
    isExtra?: boolean;
}

type CardZoneContent = { cardId?: number };
type DeckZoneContent = { numberOfCards: number };
type GraveyardZoneContent = { cardIds: number[] };

interface HalfBoardZonesContent {
    hero: CardZoneContent,
    swordL: CardZoneContent,
    swordR: CardZoneContent,
    shield: CardZoneContent,
    archerL: CardZoneContent,
    archerR: CardZoneContent,
    field: CardZoneContent,
    deck: DeckZoneContent,
    extraDeck: DeckZoneContent,
    graveyard: GraveyardZoneContent,
    extraGraveyard: GraveyardZoneContent,
    banished: GraveyardZoneContent,
}

type BoardZonesConfig = Record<PlayerType, Record<ZonesNames, ZoneConfig>>;
type BoardZonesContent = Record<PlayerType, HalfBoardZonesContent>;



export default function PrototypeMatch() {
    // --- Functions ---

    // About modalCardFullscreen
    // function hideModalCardFullscreen() { set_modalCardFullscreen({ isOpen: false, cardId: -1 }) }



    // --- Logic ---

    // Handle modalCardFullscreen
    // const [modalCardFullscreen, set_modalCardFullscreen] = useState<{ isOpen: boolean, cardId: number }>({ isOpen: false, cardId: -1 })

    // Build BoardJSX with cards content or not
    const boardJSX = (
        <div className="board">
        <div className="zone hasNoContent deck opponent">deck</div>
        <div className="zone hasNoContent extraDeck opponent">extraDeck</div>
        <div className="zone hasNoContent graveyard opponent">graveyard</div>
        <div className="zone hasNoContent extraGraveyard opponent">extraGraveyard</div>
        <div className="zone hasNoContent banished opponent">banished</div>
        <div className="zone hasNoContent shield opponent">shield</div>
        <div className="zone hasNoContent archerL opponent">archerL</div>
        <div className="zone hasNoContent archerR opponent">archerR</div>
        <div className="zone hasNoContent swordL opponent">swordL</div>
        <div className="zone hasNoContent swordR opponent">swordR</div>
        <div className="zone hasNoContent field opponent">field</div>
        <div className="zone hasNoContent hero opponent">hero</div>

        <div className="zone hasNoContent deck player">deck</div>
        <div className="zone hasNoContent extraDeck player">extraDeck</div>
        <div className="zone hasNoContent graveyard player">graveyard</div>
        <div className="zone hasNoContent extraGraveyard player">extraGraveyard</div>
        <div className="zone hasNoContent banished player">banished</div>
        <div className="zone hasNoContent shield player">shield</div>
        <div className="zone hasNoContent archerL player">archerL</div>
        <div className="zone hasNoContent archerR player">archerR</div>
        <div className="zone hasNoContent swordL player">swordL</div>
        <div className="zone hasNoContent swordR player">swordR</div>
        <div className="zone hasNoContent field player">field</div>
        <div className="zone hasNoContent hero player">hero</div>
        {/* {Object.entries(boardZonesConfig).map(([playerType, zones]) => (
            Object.entries(zones).map(([zoneName, config]) => {
                if (zoneName === 'field' || zoneName === 'banished') return null;
                return renderZone(
                    playerType as PlayerType,
                    zoneName as ZonesNames,
                    config.readableName,
                    config.gridRowStart!,  // change
                    config.gridColStart!,  // change
                    config.isDeck,
                    config.isGraveyard,
                    config.isExtra
                );
            })
        ))} */}
    </div>
    );




    return (
        <div className="PrototypeMatch">
            <div className="adaptiveArea" >
                <div className="boardContainer">
                        {boardJSX}
                </div>
            </div>
            {/* {modalCardFullscreen.isOpen && <PrototypeModalCardFullscreen cardId={modalCardFullscreen.cardId} onModalClosed={hideModalCardFullscreen} />} */}
        </div>
    )
}