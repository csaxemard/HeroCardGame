import { type Card } from "@/types/cardGameElements";



// --- About the players ---

export type Players = "p2" | "p1";



// --- About the board ---

export type ZonesNames = "hero" | "swordL" | "swordR" | "shield" | "archerL" | "archerR" | "field" | "deck" | "exDeck" | "gy" | "exGy" | "ban" | "hand";
export type ZonesReadableNames = "Héros" | "Épée" | "Bouclier" | "Archer" | "Terrain" | "Deck" | "Extra Deck" | "Cimetière" | "Extra Cimetière" | "Bannie" | "Main";

// export type FightingZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };
// export type DeckZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };
// export type GyZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };
// export type HandZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };

// export type ZoneConfig = FightingZoneConfig | DeckZoneConfig | GyZoneConfig | HandZoneConfig;
export type ZoneConfig = { readableName: ZonesReadableNames, content: CardInstance[] };

export type HalfBoardZonesConfig = Record<ZonesNames, ZoneConfig>

// export interface HalfBoardZonesConfig {
//     hero: ZoneConfig,
//     swordL: ZoneConfig,
//     swordR: ZoneConfig,
//     shield: ZoneConfig,
//     archerL: ZoneConfig,
//     archerR: ZoneConfig,
//     field: ZoneConfig,
//     deck: ZoneConfig,
//     exDeck: ZoneConfig,
//     gy: ZoneConfig,
//     exGy: ZoneConfig,
//     ban: ZoneConfig,
//     hand: ZoneConfig,
// }



// --- About the match ---

export interface PlayerData {
    name: string,
    deck: number[],
    exDeck: number[],
}

export interface CardInstance {
    uuid: string,
    card: Card
    isFaceDown: boolean,
    // token?: { name: string, amount: number }
}
