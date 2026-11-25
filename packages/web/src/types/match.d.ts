import { type Card_Type } from "@/types/cardGameElements";



// About the players
export type PlayerType = "opponent" | "player";



// About the match

export interface CardInstance {
    uuid: string,
    card: Card_Type
    // token?: { name: string, amount: number }
}
