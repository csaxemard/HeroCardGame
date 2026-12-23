import type { Card_Type } from "@/Types/CardGameElements";

/**
 * - Vérifie qu'une carte a bien une atk et une def
 * - Permet d'avoir le type assertion de TS sur card.atk et card.def
 */
export function checkCardCanFight(
    card: Card_Type
): card is Card_Type & { atk: number, def: number } {
    return typeof card.atk == "number" && typeof card.def === "number"
}
