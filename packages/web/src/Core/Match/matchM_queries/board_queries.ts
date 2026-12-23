import type { Board } from "@/Types/Match"
import type { CardInstance } from "../cardInstance"
import type MatchManager from "../matchManager"

/**
 * - Fonctions helper qui parcourent le board pour en retourner des éléments 
 */
const _board_queries = {
    /**
     * - Helper to retrieve a card instance based only on its uuid
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _getCardInstanceByUuid: (matchM: MatchManager, uuid: string): CardInstance | undefined => {
        for (const player of ["p1", "p2"] as const) {
            for (const zone of Object.keys(matchM.board[player]) as (keyof Board["p1"])[]) {
                const found = matchM.board[player][zone].find(ci => ci.uuid === uuid)
                if (found) return found
            }
        }
        return undefined
    },

    /**
     * - Helper to retrieve the zone and zonePlayer where a card is located on the board
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    // _getCardLocation: (matchM: MatchManager, uuid: string): { player: Players, zone: ZonesNames } | undefined => {
    //     for (const player of ["p1", "p2"] as Players[]) {
    //         for (const zone of Object.keys(matchM._board[player]) as ZonesNames[]) {
    //             if (matchM._board[player][zone].some(card => card.uuid === uuid))
    //                 return { player, zone }
    //         }
    //     }
    // }
}

export default _board_queries;