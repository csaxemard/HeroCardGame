import type { DefeatCauses, TurnPhasesNames } from "@/Types/Match";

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

export const orderedTurnPhases: TurnPhasesNames[] = ["draw", "standby", "flip", "battle", "shift", "end"]
