import type { Card_Type } from "@/Types/CardGameElements";
import Utils from "@/utils";

export class CardInstance {
    uuid: string;
    card: Card_Type;
    isFaceDown: boolean;

    constructor(card: Card_Type, isFaceDown: boolean) {
        this.uuid = Utils.generateUUID();
        this.card = {...card};   // Avant j'avais this.card = card; Et ça mettait une référence vers l'original. Quand on modifiait cardInstance.card.atk ça modifiait l'original aussi
        this.isFaceDown = isFaceDown;
    }
}