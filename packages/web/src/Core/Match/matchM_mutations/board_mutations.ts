/**
 * # boardMutations.ts  
 * 
 * - Fonctions qui modifient le board du match, sans prendre aucune décision basée sur des règles de jeu
*/

import { cards } from "@/Core/CardGameElements/allCards";
import type { PlayerData, Players, ZonesNames } from "@/Types/Match";
import Utils from "@/utils";
import { CardInstance } from "@/Core/Match/cardInstance";
import MatchManager from "../matchManager";
import _board_queries from "../matchM_queries/board_queries";
import { heroCategories } from "@/Core/CardGameElements/cardGameElements_constants";



/**
 * - Fonctions qui modifient le board du match, sans prendre aucune décision basée sur des règles de jeu
 * - Ces fonctions modifient elles-mêmes le matchManager qui leur est passé 
 * - Gestion des erreurs : Elles font des throw si l'action est physiquement irréalisable (eg: drawcard mais deck vide)
 *     - Elles ne font pas des throw ou des return error si l'action est interdite dans les règles du jeu, c'est aux actions de vérifier ça, pas aux mutations
 * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
 */
const _board_mutations = {
    /**
     * - Change le contenu d'une zone du board
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     * 
     * #### Exemples :
     * ```ts
     * this.updateZone(matchM, "p2", "hand", prevCards => [...prevCards, newCardInstance]);   // Ajouter une carte à la zone
     * this.updateZone(matchM, "p2", "hand", prevCards => prevCards.filter(card => card.uuid !== "uuidSpecifique"));   // Supprimer une carte de la zone
     * ```
    */
    _updateZoneContent: (
        matchM: MatchManager,
        player: Players,
        zone: ZonesNames,
        callbackUpdateZoneContent: (prevCardInstances: CardInstance[]) => CardInstance[],
    ): void => {
        const zoneContentToUpdate = matchM.board[player][zone];
        const newZoneContent = callbackUpdateZoneContent(zoneContentToUpdate)

        matchM._board = { ...matchM.board, [player]: { ...matchM.board[player], [zone]: newZoneContent } };
    },

    /**
     * - Supprime une carte d'une zone du board
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _removeCardFromZone: (
        matchM: MatchManager,
        zonePlayer: Players,
        zone: ZonesNames,
        /** Uuid de la CardInstance à enlever */ uuid: string,
    ): void => {
        // Validation

        const cardExists = matchM.board[zonePlayer][zone].some(card => card.uuid === uuid);
        if (!cardExists) throw new Error("Error: CardInstance doesn't exist in SourceZone\n");

        // Logique

        _board_mutations._updateZoneContent(matchM, zonePlayer, zone,
            (prevCards) => prevCards.filter(card => card.uuid !== uuid),
        );
    },

    /**
     * - Ajoute une carte à une zone du board
     * - Paramètre : indexInZone (Default 0)
     *     - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
     *     - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …)  
     * - Note : La carte affichée au dessus de la pile d'une zone est zone[0]
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _addCardToZone: (
        matchM: MatchManager,
        zonePlayer: Players,
        zone: ZonesNames,
        /** - CardInstance à ajouter à la zone */ cardInstance: CardInstance,
        /** - (Default 0)
          * - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
          * - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …) */
        indexInZone: number = 0,
    ): void => {
        _board_mutations._updateZoneContent(matchM, zonePlayer, zone, (prevCards) => {
            const newCards = [...prevCards];
            const startIndex = indexInZone < 0 ? newCards.length + indexInZone + 1 : indexInZone;
            newCards.splice(startIndex, 0, cardInstance);
            return newCards;
        });
    },

    /** 
     * - Déplace une carte d'une zone à une autre
     * - Paramètre : indexInZone (Default 0)
     *     - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
     *     - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …)  
     * - Note : La carte affichée au dessus de la pile d'une zone est zone[0]
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _moveCardBetweenZones: (
        matchM: MatchManager,
        sourceZonePlayer: Players,
        sourceZone: ZonesNames,
        targetZonePlayer: Players,
        targetZone: ZonesNames,
        cardToMove: CardInstance,
        /** - (Default 0)
          * - `indexInZone` ≥ 0 : Insertion à cette position (0 = début, 1 = après le 1er, …)  
          * - `indexInZone` < 0 : depuis la fin (-1 = en dernier, -2 = en avant-dernier, …) */
        indexInZone: number = 0,
    ): void => {
        // Validations

        if (sourceZonePlayer === targetZonePlayer && sourceZone === targetZone) {
            return;   // [_moveCardBetweenZones] La zone source est la même que la zone cible
        }

        const cardExists = matchM.board[sourceZonePlayer][sourceZone].some(card => card.uuid === cardToMove.uuid);
        if (!cardExists) {
            throw new Error("[_moveCardBetweenZones] La carte n'existe pas dans la zone source");
        };

        // Logique

        _board_mutations._removeCardFromZone(matchM, sourceZonePlayer, sourceZone, cardToMove.uuid);
        _board_mutations._addCardToZone(matchM, targetZonePlayer, targetZone, cardToMove, indexInZone);
    },

    /** 
     * - Déplace une carte vers le cimetière ou l'extra cimetière
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _moveToGy: (
        matchM: MatchManager,
        card: CardInstance,
    ): void => {
        const loc = _board_queries._getCardLocation(matchM, card.uuid)
        if (!loc) throw new Error("[_moveToGy] La carte n'est pas sur le plateau");

        _board_mutations._moveCardBetweenZones(matchM, loc.player, loc.zone, card.owner, heroCategories.includes(card.card.category) ? "exGy" : "gy", card, 0)
    },


    /**
     * Retourne une carte face cachée ou face verso
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
     */
    _turnCardFaceDownOrUp: (
        matchM: MatchManager,
        cardToTurn: CardInstance,
        turnDownOrUp: "down" | "up",
    ): void => {
        if (cardToTurn.isFaceDown && turnDownOrUp == "down") throw new Error(`[_turnCardFaceDownOrUp] La carte est déjà face ${turnDownOrUp == "down" ? "verso" : "recto"}`);

        const loc = _board_queries._getCardLocation(matchM, cardToTurn.uuid)
        if (loc == undefined) throw new Error("[_turnCardFaceDownOrUp] La carte n'existe pas sur le plateau");

        _board_mutations._updateZoneContent(matchM, loc.player, loc.zone, (prevCards) => {
            return prevCards.map(card => (
                (card.uuid == cardToTurn.uuid) ? { ...card, isFaceDown: turnDownOrUp == "down" } : card
            ));
        });
    },

    /**
     * - Déplace une carte du dessus du deck d'un joueur à sa main, et la retourne face recto si P1
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _drawCard: (
        matchM: MatchManager,
        player: Players,
    ): void => {
        const deck = matchM.board[player].deck
        if (deck.length == 0) throw new Error("[_drawCard] Le deck est vide");

        const cardToDraw = deck[0]    // Note : La carte affichée au dessus de la pile d'une zone est zone[0]
        _board_mutations._moveCardBetweenZones(matchM, player, "deck", player, "hand", cardToDraw, -1)
        if (player == "p1") _board_mutations._turnCardFaceDownOrUp(matchM, cardToDraw, "up")
    },

    /**
     * - Mélange le contenu d'une zone (le deck en général)
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _shuffleZone: (
        matchM: MatchManager,
        player: Players,
        zone: ZonesNames,
    ): void => {
        _board_mutations._updateZoneContent(matchM, player, zone,
            (prevCards) => Utils.arrayShuffle(prevCards)
        );
    },

    /**
     * - Crée le board de départ, avec juste les decks et leurs cardInstances
     * - ### Private for matchManager modules (Accès autorisé uniquement aux modules situés dans `@/Core/Match/`)
    */
    _populateStartingBoard: (
        matchM: MatchManager,
        playersData: Record<Players, PlayerData>,
    ): void => {
        const createCardInstancesFromDeck = (deck: number[], player: Players): CardInstance[] => {
            return deck.map((cardId) => new CardInstance(cards[cardId], true, player))
        }

        for (const player of Object.keys(playersData) as Players[]) {
            const playerData = playersData[player];

            const deckCards = createCardInstancesFromDeck(playerData.deck, player)
            const exDeckCards = createCardInstancesFromDeck(playerData.exDeck, player);

            _board_mutations._updateZoneContent(matchM, player, "deck", () => deckCards)
            _board_mutations._updateZoneContent(matchM, player, "exDeck", () => exDeckCards)
            _board_mutations._shuffleZone(matchM, player, "deck")
        }
    },
}



export default _board_mutations;