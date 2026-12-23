import type { CardInstance } from "@/Core/Match/cardInstance";

export type { CardInstance } from "@/Core/Match/cardInstance";



// --- About the players ---

export type Players = "p2" | "p1";



// --- About the board ---

export type ZonesNames = "hero" | "swordL" | "swordR" | "shield" | "archerL" | "archerR" | "field" | "deck" | "exDeck" | "gy" | "exGy" | "ban" | "hand";
export type ZonesReadableNames = "Héros" | "Épée" | "Bouclier" | "Archer" | "Terrain" | "Deck" | "Extra Deck" | "Cimetière" | "Extra Cimetière" | "Bannie" | "Main";
export type ZoneContent = CardInstance[];
export type HalfBoardZones = Record<ZonesNames, CardInstance[]>;
export type Board = Record<Players, HalfBoardZones>;

export type CardsLocations = Map<string, { player: Players; zone: ZonesNames }>;


// --- About the match ---

export interface PlayerData {
    name: string,
    deck: number[],
    exDeck: number[],
}

export type MatchPhasesNames = "init" | "decidingFirstPlayer" | "duel" | "end";
export type TurnPhasesNames = "draw" | "standby" | "flip" | "battle" | "shift" | "end";

export type DecidingFirstPlayer_PhaseData = (
    | { step: "miniGame" }
    | { step: "waitingDecision", decider: Players }
    | { step: "decided", firstPlayer: Players }
)

export type TurnPhaseData_standby = {}
export type TurnPhaseData_draw = { drawsRemaining: number}
export type TurnPhaseData_flip = { remainingNormalSummons: number }
export type TurnPhaseData_battle = { /* - Liste d'uuid */ hasAttacked: string[] }
export type TurnPhaseData_shift = { hasShifted: string[] }
export type TurnPhaseData_end = {}
export type DefeatCauses = "noHeroLeft" | "cantDraw" | "gaveUp"

export type DuelData = {
    firstPlayer: Players,
    currentPlayer: Players,
    /** nombre positif. Commence à 1 */ turn: number,
    winner: Players | undefined,
    defeatCause: DefeatCauses | undefined,
    turnPhase:
    | { name: "draw", data: TurnPhaseData_draw }
    | { name: "standby", data: TurnPhaseData_standby }
    | { name: "flip", data: TurnPhaseData_flip }
    | { name: "battle", data: TurnPhaseData_battle, }
    | { name: "shift", data: TurnPhaseData_shift, }
    | { name: "end", data: TurnPhaseData_end },
}


// export type MatchPhase = (
//     | { name: "init" }
//     | { name: "decidingFirstPlayer", data: MatchPhaseData_decidingFirstPlayer }
//     | { name: "duel", data: MatchPhaseData_duel }
// )



// --- About the match logs ---

export interface Message {
    id: number;
    text: string;
    isCentered?: boolean;
}
