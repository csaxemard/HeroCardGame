import type { CardInstance } from "@/Core/Match/cardInstance";

export type { CardInstance } from "@/Core/Match/cardInstance";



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

export type MatchPhaseNames = "init" | "decidingFirstPlayer" | "duel"
export type MatchPhaseData_decidingFirstPlayer = (
    | { step: "miniGame" }
    | { step: "waitingDecision", decider: Players }
    | { step: "decided", firstPlayer: Players }
)
export type MatchPhaseData_duel = {
    firstPlayer: Players,
    currentPlayer: Players,
    turnNb: number,
    winner: Players | undefined,
    defeatCause: "noHeroLeft" | "cantDraw" | "gaveUp" | undefined,
    turnPhase:
    | { name: "standby", }
    | { name: "draw", }
    | { name: "flip", data: { remainingNormalSummons: number } }
    | { name: "battle", data: { hasAttacked: string[] }, }
    | { name: "shift", }
    | { name: "end", },
}


export type MatchPhase = (
    | { name: "init" }
    | { name: "decidingFirstPlayer", data: MatchPhaseData_decidingFirstPlayer }
    | { name: "duel", data: MatchPhaseData_duel }
)

export interface Message {
    id: number;
    text: string;
    isCentered?: boolean;
}
