import type { Card_Type } from "@/Types/CardGameElements";
import type { Players, ZonesNames } from "@/Types/Match";
import Utils from "@/utils";



export class CardInstance {
    uuid: string
    card: Card_Type
    isFaceDown: boolean
    /** - The card's original player */ owner: Players
    /** - The player who currently has the card */ player: Players
    /** - The card's current zone */ zone: ZonesNames



    constructor(
        card: Card_Type,
        isFaceDown: boolean,
        owner: Players,
        startingPlayer: Players,
        startingZone: ZonesNames
    ) {
        this.uuid = Utils.generateUUID()
        this.card = { ...card }   // Avant j'avais this.card = card; Et ça mettait une référence vers l'original. Quand on modifiait cardInstance.card.atk ça modifiait l'original aussi
        this.isFaceDown = isFaceDown
        this.owner = owner
        this.player = startingPlayer
        this.zone = startingZone
    }
}