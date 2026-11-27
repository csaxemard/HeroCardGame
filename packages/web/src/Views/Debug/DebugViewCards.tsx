import { useLayoutEffect, useState } from "react";
import ClassicLayout from "@/Layouts/ClassicLayout";
import Card from "@/Components/CardGameElements/Card";
import type { Card_Type } from "@/types/cardGameElements";
import { cards } from "@/Core/CardGameElements/allCards";
import FaceDownCard from "@/Components/CardGameElements/FaceDownCard";
import styled from "styled-components";



interface Options {
    "viewMode": "oneByOne" | "allTypesAndCategories" | "cardBacks",
    "cardId": number,
}



export default function DebugViewCards() {

    // Define test cards
    const myTestCards: Record<number, Card_Type> = {
        1001: { id: 1001, name: "Artefact Eau", category: "artefact", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1002: { id: 1002, name: "Artefact Feu", category: "artefact", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1003: { id: 1003, name: "Artefact Force", category: "artefact", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1004: { id: 1004, name: "Artefact Magie", category: "artefact", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1005: { id: 1005, name: "Artefact Multicolore", category: "artefact", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1006: { id: 1006, name: "Artefact Plante", category: "artefact", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1007: { id: 1007, name: "Artefact Vent", category: "artefact", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1008: { id: 1008, name: "Combattant Eau", category: "fighter", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1009: { id: 1009, name: "Combattant Feu", category: "fighter", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1010: { id: 1010, name: "Combattant Force", category: "fighter", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1011: { id: 1011, name: "Combattant Magie", category: "fighter", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1012: { id: 1012, name: "Combattant Multicolore", category: "fighter", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1013: { id: 1013, name: "Combattant Plante", category: "fighter", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1014: { id: 1014, name: "Combattant Vent", category: "fighter", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1015: { id: 1015, name: "Terrain Eau", category: "field", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1016: { id: 1016, name: "Terrain Feu", category: "field", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1017: { id: 1017, name: "Terrain Force", category: "field", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1018: { id: 1018, name: "Terrain Magie", category: "field", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1019: { id: 1019, name: "Terrain Multicolore", category: "field", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1020: { id: 1020, name: "Terrain Plante", category: "field", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1021: { id: 1021, name: "Terrain Vent", category: "field", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1022: { id: 1022, name: "Héros Eau", category: "hero", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1023: { id: 1023, name: "Héros Feu", category: "hero", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1024: { id: 1024, name: "Héros Force", category: "hero", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1025: { id: 1025, name: "Héros Magie", category: "hero", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1026: { id: 1026, name: "Héros Multicolore", category: "hero", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1027: { id: 1027, name: "Héros Plante", category: "hero", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1028: { id: 1028, name: "Héros Vent", category: "hero", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1029: { id: 1029, name: "Dark Héros Eau", category: "darkHero", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1030: { id: 1030, name: "Dark Héros Feu", category: "darkHero", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1031: { id: 1031, name: "Dark Héros Force", category: "darkHero", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1032: { id: 1032, name: "Dark Héros Magie", category: "darkHero", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1033: { id: 1033, name: "Dark Héros Multicolore", category: "darkHero", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1034: { id: 1034, name: "Dark Héros Plante", category: "darkHero", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1035: { id: 1035, name: "Dark Héros Vent", category: "darkHero", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1036: { id: 1036, name: "Demi Héros Eau", category: "halfHero", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1037: { id: 1037, name: "Demi Héros Feu", category: "halfHero", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1038: { id: 1038, name: "Demi Héros Force", category: "halfHero", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1039: { id: 1039, name: "Demi Héros Magie", category: "halfHero", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1040: { id: 1040, name: "Demi Héros Multicolore", category: "halfHero", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1041: { id: 1041, name: "Demi Héros Plante", category: "halfHero", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1042: { id: 1042, name: "Demi Héros Vent", category: "halfHero", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1043: { id: 1043, name: "Multi Héros Eau", category: "multiHero", family: "MyLongTestCards", type: "water", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1044: { id: 1044, name: "Multi Héros Feu", category: "multiHero", family: "MyLongTestCards", type: "fire", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1045: { id: 1045, name: "Multi Héros Force", category: "multiHero", family: "MyLongTestCards", type: "force", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1046: { id: 1046, name: "Multi Héros Magie", category: "multiHero", family: "MyLongTestCards", type: "magic", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1047: { id: 1047, name: "Multi Héros Multicolore", category: "multiHero", family: "MyLongTestCards", type: "multicolored", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1048: { id: 1048, name: "Multi Héros Plante", category: "multiHero", family: "MyLongTestCards", type: "plant", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
        1049: { id: 1049, name: "Multi Héros Vent", category: "multiHero", family: "MyLongTestCards", type: "wind", stars: 10, atk: 9999, def: 9999, description: "INVOCATION : Tant que cette carte est face recto, tous les alliés et héros sur le terrain deviennent de type EAU.\n\nCIMETIERE : Tous les allies et heros regagnent leur type d'origine (cet effet ne peut pas être désactivé).", collection: "LAMA" },
    }


    // Options for this debug page
    const [options, set_options] = useState<Options>({
        viewMode: "oneByOne",
        cardId: [1, 6, 8, 28, 30, 31, 36, 45, 72, 114, 124][Math.floor(Math.random() * 11)]
    })

    // Change default rendered card (for oneByOne viewMode)
    useLayoutEffect(() => {
        // set_options(prev => ({ ...prev, cardId: 1 }))
        set_options(prev => ({ ...prev, viewMode: "cardBacks" }))
    }, [])

    // Override default card artwork for test cards, (for allTypesAndCategories viewMode)
    const testCardArtwork = 5



    return (
        <ClassicLayout hideFooter={true}>

            <div className="changeNbCardsOnScreen" style={{ fontSize: "small", display: "flex", flexDirection: "column", gap: "10%", margin: "1% 1%" }}>
                <label style={{ display: "flex", alignItems: "center", width: "stretch" }}>Afficher les cartes une par une : <input type="radio" name="viewMode" value="oneByOne" onChange={_ => set_options(prev => ({ ...prev, viewMode: "oneByOne" }))} checked={options.viewMode == "oneByOne"} /></label>
                <label style={{ display: "flex", alignItems: "center", width: "stretch" }}>Afficher les cartes test, (tous les types de toutes les catégories) :<input type="radio" name="viewMode" value="allTypesAndCategories" onChange={_ => set_options(prev => ({ ...prev, viewMode: "allTypesAndCategories" }))} checked={options.viewMode == "allTypesAndCategories"} /></label>
                <label style={{ display: "flex", alignItems: "center", width: "stretch" }}>Afficher les cartes face verso : <input type="radio" name="viewMode" value="cardBacks" onChange={_ => set_options(prev => ({ ...prev, viewMode: "cardBacks" }))} checked={options.viewMode == "cardBacks"} /></label>
            </div>

            {options.viewMode == "oneByOne" &&
                <main className="DebugViewCards centered fullHeight" style={{ width: "350px", height: "70%", maxHeight: "530px" }}>
                    <Card card={cards[options.cardId]} showTechnicalMetadata></Card>
                    <input type="number" value={options.cardId} onChange={e => set_options(prev => ({ ...prev, cardId: Number(e.target.value) }))} />
                </main>
            }
            {options.viewMode == "allTypesAndCategories" &&
                <main className="DebugViewCards centered fullHeight">
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-evenly", gap: "1%", columnGap: "1%" }}>
                        {Array.from({ length: (1049 - 1001) / 1 + 1 }, (_, index) => 1001 + index * 1).map((value, i) =>
                            // <div key={i} style={{ width: "80px" }}>
                            <div key={i} style={{ width: "110px", padding: "5px 0" }}>
                                <Card key={i} card={{ ...myTestCards[value], id: testCardArtwork }} showTechnicalMetadata canDescriptionOverflow={false}></Card>
                            </div>)
                        }
                    </div>
                </main>
            }
            {options.viewMode == "cardBacks" &&
                <StyledMain className="DebugViewCards centered fullHeight cardBacks">
                        <div>
                            <FaceDownCard></FaceDownCard>
                            <FaceDownCard isExtraDeck></FaceDownCard>
                        </div>
                </StyledMain>
            }
        </ClassicLayout>
    )
}


const StyledMain = styled.main`
    &.DebugViewCards {
        &.cardBacks {
            height: 70%;
            width: 100%;
            max-height: 70%;
            > div {
                height: 100%;
                max-height: 100%;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 4%;
            }
        }
    }
`