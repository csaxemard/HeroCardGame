import { type Card } from "@/types/cardGameElements";



// --- About the players ---

export type Players = "p2" | "p1";



// --- About the board ---

export type ZonesNames = "hero" | "swordL" | "swordR" | "shield" | "archerL" | "archerR" | "field" | "deck" | "exDeck" | "gy" | "exGy" | "ban" | "hand";
export type ZonesReadableNames = "Héros" | "Épée" | "Bouclier" | "Archer" | "Terrain" | "Deck" | "Extra Deck" | "Cimetière" | "Extra Cimetière" | "Bannie" | "Main";

export type FightingZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };
export type DeckZoneConfig = { readableName: ZonesReadableNames, nbCards: number, isExtraDeck: boolean };
export type GyZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };
export type HandZoneConfig = { readableName: ZonesReadableNames, isP2Hand: boolean, nbCards?: number, content?: CardInstance[] };

export type ZoneConfig = FightingZoneConfig | DeckZoneConfig | GyZoneConfig | HandZoneConfig;

export interface HalfBoardZonesConfig {
    hero: FightingZoneConfig,
    swordL: FightingZoneConfig,
    swordR: FightingZoneConfig,
    shield: FightingZoneConfig,
    archerL: FightingZoneConfig,
    archerR: FightingZoneConfig,
    field: FightingZoneConfig,
    deck: DeckZoneConfig,
    exDeck: DeckZoneConfig,
    gy: GyZoneConfig,
    exGy: GyZoneConfig,
    ban: GyZoneConfig,
    hand: HandZoneConfig,
}



// --- About the match ---

export interface PlayerData {
    name: string,
    deck: number[],
    exDeck: number[],
}

export interface CardInstance {
    uuid: string,
    card: Card
    // isFaceDown?: boolean,
    // token?: { name: string, amount: number }
}
