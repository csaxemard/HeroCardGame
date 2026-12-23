import type { DefeatCauses, TurnPhasesNames, ZonesNames } from "@/Types/Match";

export const matchEndCauseMsg: Record<"win" | "lose", Record<DefeatCauses, string>> = {
    win: {
        noHeroLeft: "Vous avez vaincu les 3 héros de l'adversaire.",
        cantDraw: "L'adversaire n'a plus de carte à piocher.",
        gaveUp: "L'adversaire a abandonnné.",
    },
    lose: {
        noHeroLeft: "Vos 3 héros ont été vaincus.",
        cantDraw: "Vous n'avez plus de carte à piocher.",
        gaveUp: "Vous avez abandonné.",
    },
}

export const zones: ZonesNames[] = ["hero", "swordL", "swordR", "archerL", "archerR", "shield", "field", "deck", "exDeck", "gy", "exGy", "ban", "hand"]
export const monsterZones: ZonesNames[] = ["swordL", "swordR", "archerL", "archerR", "shield", "field"]

export const aliveZones: ZonesNames[] = ["hero", "swordL", "swordR", "archerL", "archerR", "shield", "field", "deck", "exDeck", "hand"]
export const summonedZones: ZonesNames[] = ["hero", "swordL", "swordR", "archerL", "archerR", "shield", "field"]
export const canAttackZones: ZonesNames[] = ["hero", "swordL", "swordR", "archerL", "archerR"]
export const canGetAttackedZones: ZonesNames[] = ["hero", "swordL", "swordR"]

export const orderedTurnPhases: TurnPhasesNames[] = ["draw", "standby", "flip", "battle", "shift", "end"]