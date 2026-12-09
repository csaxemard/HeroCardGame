/**
 * # boardMutations.ts  
 * 
 * - Fonctions pures qui modifient le board du match
*/

import type { SuccessResults } from "@/types/globalApp";
import type { Board, CardsLocations, PlayerData, Players, ZonesNames } from "@/types/match";
import { CardInstance } from "./cardInstance";
import Utils from "@/utils";
import { cards } from "../CardGameElements/allCards";



/**
 * - Change le contenu d'une zone du board
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
* 
 * #### Exemples :
 * ```ts
 * this.updateZone("p2", "hand", previousCards => [...previousCards, newCardInstance]);   // Ajouter une carte à la zone
 * this.updateZone("p2", "hand", previousCards => previousCards.filter(cardInstance => cardInstance.uuid !== "uuidSpecifique"));   // Supprimer une carte de la zone
 * ```
 */
export function updateZoneContent(
    board: Board,
    cardsLocations: CardsLocations,
    player: Players,
    zone: ZonesNames,
    callbackUpdateZoneContent: (prevCardInstances: CardInstance[]) => CardInstance[],
): { board: Board, cardsLocations: CardsLocations } {
    const zoneContentToUpdate = board[player][zone];
    const newZoneContent = callbackUpdateZoneContent(zoneContentToUpdate)

    const newBoard = { ...board, [player]: { ...board[player], [zone]: newZoneContent } };

    // Update cardInstancesLocations
    for (const card of zoneContentToUpdate) {
        const cardLoc = cardsLocations.get(card.uuid);
        if (cardLoc?.zone === zone && cardLoc?.player === player) cardsLocations.delete(card.uuid);
    }
    for (const card of newZoneContent) cardsLocations.set(card.uuid, { player, zone });

    return { board: newBoard, cardsLocations: cardsLocations };
}

/**
 * - Supprime une carte d'une zone du board
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
*/
export function removeCardFromZone(
    board: Board,
    cardsLocations: CardsLocations,
    zonePlayer: Players,
    zone: ZonesNames,
    /** Uuid de la CardInstance à enlever */ uuid: string,
): { board: Board, cardsLocations: CardsLocations } | undefined {

    // Validation
    const cardExists = board[zonePlayer][zone].some(card => card.uuid === uuid);
    if (!cardExists) { console.error("Error: CardInstance doesn't exist in SourceZone\n"); return undefined; };

    return updateZoneContent(
        board, cardsLocations, zonePlayer, zone,
        (prevCards) => prevCards.filter(card => card.uuid !== uuid),
    );
}

/**
 * - Ajoute une carte à une zone du board
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
 * - Note : La carte affichée au dessus de la pile d'une zone est zone[-1]
 * 
 * <br/>
 * 
 * - (Paramètre) indexInZone (Default -1)
 *     - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
 *     - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …)  
 */
export function addCardToZone(
    board: Board,
    cardsLocations: CardsLocations,
    zonePlayer: Players,
    zone: ZonesNames,
    /** - CardInstance à ajouter à la zone */ cardInstance: CardInstance,
    /** - (Default -1)
      * - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
      * - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …) */
    indexInZone: number = -1,
): { board: Board, cardsLocations: CardsLocations } {
    return updateZoneContent(board, cardsLocations, zonePlayer, zone, (prevCards) => {
        const newCards = [...prevCards];
        const startIndex = indexInZone < 0 ? newCards.length + indexInZone + 1 : indexInZone;
        newCards.splice(startIndex, 0, cardInstance);
        return newCards;
    });
}

/** 
 * - Déplace une carte d'une zone à une autre
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
 * - Note : La carte affichée au dessus de la pile d'une zone est zone[-1]
 * 
 * <br/>
 * 
 * - (Paramètre) indexInZone (Default -1)
 *     - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
 *     - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …)  
 */
export function moveCardBetweenZones(
    board: Board,
    cardsLocations: CardsLocations,
    sourceZonePlayer: Players,
    sourceZone: ZonesNames,
    targetZonePlayer: Players,
    targetZone: ZonesNames,
    cardInstanceToMove: CardInstance,
    /** - (Default -1)
      * - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
      * - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …) */
    indexInZone: number = -1,
): { board: Board, cardsLocations: CardsLocations } | undefined {
    const validate_moveCard = (): SuccessResults => {
        if (sourceZonePlayer === targetZonePlayer && sourceZone === targetZone) {
            return { success: false, error: ["Error: A card can not be moved to it's original zone\n"] };
        }

        const cardExists = board[sourceZonePlayer][sourceZone]
            .some(cardInstance => cardInstance.uuid === cardInstanceToMove.uuid);
        if (!cardExists) {
            return { success: false, error: ["Error: CardInstance doesn't exist in SourceZone\n", { cardInstanceToMove }] };
        };

        return { success: true }
    }

    // Validation
    const validationR = validate_moveCard()
    if (!validationR.success) { console.error(...validationR.error); return undefined; }

    const afterRemove = removeCardFromZone(board, cardsLocations, sourceZonePlayer, sourceZone, cardInstanceToMove.uuid);
    if (afterRemove == undefined) return undefined;

    const afterAdd = addCardToZone(afterRemove.board, afterRemove.cardsLocations, targetZonePlayer, targetZone, cardInstanceToMove, indexInZone);
    return afterAdd;
}

/**
 * - Déplace une carte du dessus du deck d'un joueur à sa main
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
* */
export function moveCardFromDeckToHand(
    board: Board,
    cardsLocations: CardsLocations,
    player: Players
): { board: Board, cardsLocations: CardsLocations } | undefined {
    const deck = board[player].deck

    if (deck.length === 0) { console.error("Deck is empty"); return undefined; }

    const cardInstanceToDraw = deck[deck.length - 1]    // Note : La carte affichée au dessus de la pile d'une zone est zone[-1]
    return moveCardBetweenZones(board, cardsLocations, player, "deck", player, "hand", cardInstanceToDraw, -1)
}

/**
 * - Mélange le deck d'un joueur
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
*/
export function shuffleDeck(
    board: Board,
    cardsLocations: CardsLocations,
    player: Players
): { board: Board, cardsLocations: CardsLocations } {
    return updateZoneContent(board, cardsLocations, player, "deck",
        (prevCardInstances) => Utils.arrayShuffle(prevCardInstances)
    );
}

/**
 * - Crée le board de départ, avec juste les decks et leurs cardInstances
 * - Met aussi à jour cardsLocations, qui garde une référence de l'emplacement de chaque cardInstance sur le board
 * - La variable retournée doit remplacer celle du matchManager pour finaliser la mutation
*/
export function populateStartingBoard(
    board: Board,
    cardsLocations: CardsLocations,
    playersData: Record<Players, PlayerData>,
): { board: Board, cardsLocations: CardsLocations; } {
    const createCardInstancesFromDeck = (deck: number[]): CardInstance[] => {
        return deck.map((cardId) => new CardInstance(cards[cardId], true))
    }

    let newBoard = board
    let newCardsLocations = cardsLocations

    for (const player of Object.keys(playersData) as Players[]) {
        const playerData = playersData[player];

        const deckCards = createCardInstancesFromDeck(playerData.deck)
        const exDeckCards = createCardInstancesFromDeck(playerData.exDeck);

        let result;
        result = updateZoneContent(newBoard, newCardsLocations, player, "deck", () => deckCards)
        result = updateZoneContent(result.board, result.cardsLocations, player, "exDeck", () => exDeckCards)
        newBoard = result.board
        newCardsLocations = result.cardsLocations

        shuffleDeck(newBoard, newCardsLocations, player)
    }

    return { board: newBoard, cardsLocations: newCardsLocations };
}