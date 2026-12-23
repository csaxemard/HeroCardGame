import type { CardCategories, CardCollectionsAcronyms } from "@/Types/CardGameElements";

export const cardCollections: Record<CardCollectionsAcronyms, string> = {
    LADL: "Les Armes de Légende",
    LAMA: "L'Art des Maîtres",
    SELI: "Le Secret des Limbes",
    RBGD: "Rainbowgeddon",
    WOD: "Wings of Destiny",
}

export const heroesCategories: CardCategories[] = ["hero", "halfHero", "darkHero", "multiHero"]
export const monstersCategories: CardCategories[] = ["artefact", "field", "fighter"]

export const canFightCategories: CardCategories[] = ["hero", "halfHero", "darkHero", "multiHero", "fighter"]