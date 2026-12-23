/**
 * # initActions.ts  
 * 
 * - Fonctions qui effectuent des actions selon des règles, lors du duel
 * - Si la fonction ne fait que poser un état → mutation. Si elle décide quel état poser selon des règles → action
 * - Elles sont préfixées de _ car elles sont destinées à être internes à matchManager
 * - Si un composant React veut les utiliser, il doit passer par le getter du matchManager
*/

import type { SuccessResults } from "@/Types/GlobalApp";
import type MatchManager from "../matchManager";
import _decidingFirstPlayer_actions from "./decidingFirstPlayer_actions";
import { cards } from "@/Core/CardGameElements/allCards";
import _duel_actions from "./duel_actions";



const ERROR_MSGS = {
    wrongDeckCardsNb: "Le deck doit contenir entre 30 et 40 cartes",
    wrongExDeckCardsNb: "Le deck doit contenir entre 3 et 12 cartes\n(héros = 3, dark-héros ≤ 3, multi-héros ≤ 3, demi-héros ≤ 3)",
    tooManyDuplicatesInDeck: "Le deck ne peut pas contenir plus de 3 exemplaires d'une même carte",
    nonExistentCard: "L'un des decks contient une carte inexistante",
    wrongHeroesNb: "L'extra deck doit contenir 3 héros",
    tooManyDarkHeroes: "Il ne peut pas y avoir plus de 3 dark-héros dans l'extra deck",
    tooManyMultiHeroes: "Il ne peut pas y avoir plus de 3 multi-héros dans l'extra deck",
    tooManyHalfHeroes: "Il ne peut pas y avoir plus de 3 half-héros dans l'extra deck",

    emptyDeckOrExDeck: "Le deck ou extraDeck ne peut pas être vide",
    wrongInitGameCall: "La méthode _initMatch de MatchManager ne peut être appelée que si _matchPhase est 'init'",
}

const VALID_DECK_DETAILS = {
    deck: {
        minCards: 30,
        maxCards: 40,
        maxDuplicates: 3,
    },
    exDeck: {
        minCards: 3,
        maxCards: 12,
        correctNbHeroes: 3,
        maxDarkHeroes: 3,
        maxMultiHeroes: 3,
        maxHalfHeroes: 3,
    }
}

const _init_actions = {
    /**
     * - A utiliser une seule fois après avoir instancié le matchManager
     * - Valide les playerData
     * - Passe à la phase decidingFirstPlayer
    */
    _initMatch: (matchM: MatchManager): void => {
        const validatePlayersData = (): SuccessResults => {
            if (matchM._options.bypassValidatePlayersData) return { success: true }   // devtool-on bypassValidatePlayersData

            let error: string | undefined;

            Object.entries(matchM.playersData).forEach(([player, playerData]) => {
                const deckExistsOk = !(playerData.deck.length == 0)
                const deckMinCardsOk = playerData.deck.length >= VALID_DECK_DETAILS.deck.minCards
                const deckMaxCardsOk = playerData.deck.length <= VALID_DECK_DETAILS.deck.maxCards
                const exDeckMinCardsOk = playerData.exDeck.length >= VALID_DECK_DETAILS.exDeck.minCards
                const exDeckMaxCardsOk = playerData.exDeck.length <= VALID_DECK_DETAILS.exDeck.maxCards

                const duplicatesCounts: Record<number, number> = {}
                for (const id of playerData.deck) duplicatesCounts[id] = (duplicatesCounts[id] ?? 0) + 1
                const deckMaxDuplicatesOk = Object.values(duplicatesCounts).some(count => count <= VALID_DECK_DETAILS.deck.maxDuplicates)

                const exCards = playerData.exDeck.map(id => cards[id])
                const allCardsExistOk = !exCards.some(card => !card)

                const correctNbHeroesOk = exCards.filter(c => c?.category === "hero").length == VALID_DECK_DETAILS.exDeck.correctNbHeroes
                const maxDarkHeroesOk = exCards.filter(c => c?.category === "darkHero").length <= VALID_DECK_DETAILS.exDeck.maxDarkHeroes
                const maxMultiHeroesOk = exCards.filter(c => c?.category === "multiHero").length <= VALID_DECK_DETAILS.exDeck.maxMultiHeroes
                const maxHalfHeroesOk = exCards.filter(c => c?.category === "halfHero").length <= VALID_DECK_DETAILS.exDeck.maxHalfHeroes

                if (!deckExistsOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.emptyDeckOrExDeck}`; return { success: false, error } };
                if (!(deckMinCardsOk && deckMaxCardsOk)) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongDeckCardsNb}`; return { success: false, error } };
                if (!(exDeckMinCardsOk && exDeckMaxCardsOk)) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongExDeckCardsNb}`; return { success: false, error } };
                if (!deckMaxDuplicatesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDuplicatesInDeck}`; return { success: false, error } };
                if (!allCardsExistOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.nonExistentCard}`; return { success: false, error } };
                if (!correctNbHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.wrongHeroesNb}`; return { success: false, error } };
                if (!maxDarkHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyDarkHeroes}`; return { success: false, error } };
                if (!maxMultiHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyMultiHeroes}`; return { success: false, error } };
                if (!maxHalfHeroesOk) { error = `Erreur [MatchManager], joueur ${player}: ${ERROR_MSGS.tooManyHalfHeroes}`; return { success: false, error } };
            });

            if (error) return { success: false, error: [error] }
            return { success: true }
        }



        // Validations

        if (matchM._matchPhase != "init") throw new Error(`Erreur [MatchManager]: ${ERROR_MSGS.wrongInitGameCall}`);

        const result = validatePlayersData()
        if (!result.success) { console.error(result.error); return; }

        // Init match

        if (matchM._options.debug) matchM._debug_enableDebugOptions()

        if (matchM._options.bypassDecideFirstPlayer) {
            matchM._matchPhase = "decidingFirstPlayer"
            matchM._decidingFirstPlayer_phaseData = { step: "decided", firstPlayer: matchM._options.bypassDecideFirstPlayer }
            matchM._emit();
            
            _duel_actions._startDuel(matchM)
            return;
        }

        _decidingFirstPlayer_actions._defineFirstPlayerDecider(matchM)
    },
}

export default _init_actions;