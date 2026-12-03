import type { Card_Type } from "@/types/cardGameElements";
import Utils from "@/utils";

export class CardInstance {
    uuid: string;
    card: Card_Type;
    isFaceDown: boolean;

    constructor(card: Card_Type, isFaceDown: boolean) {
        this.uuid = Utils.generateUUID();
        this.card = card;
        this.isFaceDown = isFaceDown;
    }
}