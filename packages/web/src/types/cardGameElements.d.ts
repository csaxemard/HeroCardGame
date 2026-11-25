// About the cards :

export type CardCategories_Type = "artefact" | "champion" | "fighter" | "darkHero" | "halfHero" | "hero" | "multiHero" | "field"
export type CardFamilies_Type = "" | "ÂmesDamnées" | "AncientCodex" | "ArchangeDeL'antre-Monde" | "ArtsDuKajutsu" | "AstresNoirs" | "Atlantis" | "BoisDesFendus" | "Calussons" | "ChevaliersDraconiques" | "ChevaliersTeutoniques" | "Crocoparc" | "Croisédia" | "Désenchanté" | "Dreamcode" | "EldenQuedzacoalixir" | "Færune" | "Gardiens Stellaires Z" | "GigaBeast" | "Glorious Lux" | "Gova's Paradox" | "Invitation" | "Jurassique!" | "Magicalchimiste" | "MalédictionDesAngesDéchus" | "Masquerade" | "MiroirDesOmbres" | "Nephertys" | "Origines" | "PaperExpress" | "PhantomSkulls" | "PistonCup" | "PoussièreEnchantée" | "Quartero" | "Rainbowgeddon" | "RêvesÉcarlates" | "RochesArdentes" | "SentinelleGardienna" | "SheepSheep" | "SplinteredMemories" | "Stargazed" | "Terraflora" | "Totam" | "Tripside" | "WingsOfDestiny" | "Zephron" | "MyLongTestCards"
export type CardTypes_Type = "water" | "fire" | "force" | "magic" | "multicolored" | "plant" | "wind"
export type CardStars_Type = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type CardCollectionsAcronyms_Type = "LADL" | "LAMA" | "SELI" | "RBGD" | "WOD"

export interface Card_Type {
    id: number,
    idInCollection?: number,
    collection: CardCollectionsAcronyms_Type,
    name: string,
    family: CardFamilies_Type,
    category: CardCategories_Type,
    type: CardTypes_Type,
    stars: CardStars_Type,
    atk?: number | "?",
    def?: number | "?",
    description?: string,
};
