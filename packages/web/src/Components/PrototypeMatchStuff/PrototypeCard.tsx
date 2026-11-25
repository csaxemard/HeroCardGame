import type { PrototypeCard_Type, PrototypeCardCategories_Type, PrototypeCardTypes_Type } from "./prototypeMatchStuffTypes"
import "./PrototypeCard.css"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * ### PrototypeCard
 * - Une prototype de carte, pour tester les fonctionnalités interactives des cartes
 * - Doit fonctionner tout aussi bien qu'une carte normale
 * - Props :
 *     - `card: PrototypeCardType`
 *     - `showTechnicalMetadata?: boolean` : (default false) Affiche la référence de la carte et le copyright
 *     - `canDescriptionOverflow?: boolean` : (default false) Affiche la référence de la carte et le copyright
 *     - `noMaxHeight?: boolean` : (default false) Permet à la carte de dépasser le container (si on veut l'overflow par exemple)
 *     - `explicitStarNb?: boolean` : (default false) Affiche clairement le nombre d'étoiles
 *
 * - Note : Les cardArtworks sont référencées apr l'id des cartes (Exemple : 1.jpg)
 */
export default function PrototypeCard(
    { card, canDescriptionOverflow = false, showTechnicalMetadata = false, noMaxHeight = false, explicitStarNb = false
    }: { card: PrototypeCard_Type, canDescriptionOverflow?: boolean, showTechnicalMetadata?: boolean, noMaxHeight?: boolean, explicitStarNb?: boolean }
) {
    if (!card) {
        alert("Erreur : Tentative d'affichage d'une carte inexistante.\n[PrototypeCard.tsx]")
        console.error(`Erreur : Tentative d'affichage d'une carte inexistante.\n[PrototypeCard.tsx]\n\ncard :\n`, card)
        return (<div className={"prototypeCard"} data-error>Pas de carte ici</div>)
    };



    // Calcul dynamique de la taille de la carte, et de la taille du nom de la carte

    const prototypeCard_ref = useRef<HTMLDivElement | null>(null)
    const prototypeCardName_ref = useRef<HTMLSpanElement | null>(null)
    const [cardCurrentWidth, set_cardCurrentWidth] = useState<number>(0) // Default 0 makes text invisible while correct cardCurrentWidth is not rendered
    const [cardNameXScale, set_cardNameXScale] = useState<number | undefined>(0)

    useEffect(() => {
        // Au montage et à chaque fois que la height de div.prototypeCard change, update cardCurrentWidth
        if (!prototypeCard_ref.current) return;

        const observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                set_cardCurrentWidth(entry.target.getBoundingClientRect().width);
            }
        })

        observer.observe(prototypeCard_ref.current)
        return () => observer.disconnect()
    }, [card.id])

    useLayoutEffect(() => {
        // Au montage et à chaque fois que le nom de la carte change,
        // Calcule la taille du nom pour qu'il soit entièrement visible s'il est trop long
        const el = prototypeCardName_ref.current;
        const parent = el?.parentElement;
        if (!el || !parent) return;

        const textWidth = el.scrollWidth;
        const containerWidth = parent.getBoundingClientRect().width;
        if (!textWidth || !containerWidth) return;
        set_cardNameXScale(Math.min(containerWidth / textWidth, 1));
    }, [card.name, cardCurrentWidth]);



    // Construction dynamique des variables css qui concernent la carte

    const monstresCategories: PrototypeCardCategories_Type[] = ["artefact", "field", "fighter"]
    const heroesCategories: PrototypeCardCategories_Type[] = ["hero", "darkHero", "halfHero", "multiHero"]

    const designElementsByTypes: Record<string, Record<PrototypeCardTypes_Type, string>> = {
        icons: { "water": "🌊", fire: "🔥", force: "⚔️", magic: "🌀", multicolored: "🌈", plant: "🌳", wind: "🪽" },
        mainAccentColors: { water: "#01356f", fire: "#880101", force: "#652b02", magic: "#430731", multicolored: "#74a9d0", plant: "#185501", wind: "#c66a00" },
        outerBgColors: { water: "#00162f", fire: "#5d1515", force: "#321000", magic: "#320d27", multicolored: "#644ba9", plant: "#0c2b01", wind: "#844800" },
        innerBgColorsGradientStart: { water: "#497cb6", fire: "#cb4141", force: "#b77647", magic: "#a45f8f", multicolored: "#ff90fb", plant: "#4b992c", wind: "#d09a00" },
        innerBgColorsGradientEnd: { water: "#032654", fire: "#430001", force: "#652b02", magic: "#3d042a", multicolored: "#77a8db", plant: "#124100", wind: "#9f6600" },

        SecondAccentColorsForHeroes: { water: "#03162d", fire: "#2b0102", force: "#652b02", magic: "#190011", multicolored: "#74a9d0", plant: "#082200", wind: "#a96702" },
        SecondAccentColorsForDarkHeroes: { water: "", fire: "", force: "", magic: "#5d0b45", multicolored: "", plant: "", wind: "" },
        outerBgColorsForHalfHeroes: { water: "#9bb5d2", fire: "#d6adad", force: "#c8a489", magic: "#d9afcc", multicolored: "#c7d4ed", plant: "#c8ecb9", wind: "#e0d3b0" },
    };
    const otherDesignElements = {
        categoryIcons: { artefact: "", champion: "", fighter: "", darkHero: "⏾", halfHero: "◐", hero: "✶", multiHero: "⭐", field: "✧" },
        outerBgColorForHeroes: "#ccc",
        innerBgColorForHeroes: "#c7c7c7",
        outerBgColorForDarkHeroes: "#111",
        innerBgColorForDarkHeroes: "#050504",
        borderColorForDarkHeroes: "#010101",
        outerBgColorForMultiHeroes: "#ccc",
        cardCollectionsAcronyms: { "Les Armes de Légende": "LADL", "L'Art des Maîtres": "LAMA", "Le Secret des Limbes": "SELI", "Rainbowgeddon": "RBGD", "Wings of Destiny": "WOD" },
    }

    let cssVars_arrays: [string, string][] = [];
    cssVars_arrays.push(["--typeMainAccentColor", designElementsByTypes.mainAccentColors[card.type]])
    if (monstresCategories.includes(card.category)) cssVars_arrays.push(
        ["--outerBgColor", designElementsByTypes.outerBgColors[card.type]],
    )
    if ([...monstresCategories, "halfHero", "multiHero"].includes(card.category)) cssVars_arrays.push(
        ["--innerBgColorGradientStart", designElementsByTypes.innerBgColorsGradientStart[card.type]],
        ["--innerBgColorGradientEnd", designElementsByTypes.innerBgColorsGradientEnd[card.type]],
    )
    if (card.category == "hero") cssVars_arrays.push(
        ["--outerBgColor", otherDesignElements.outerBgColorForHeroes],
        ["--innerBgColor", otherDesignElements.innerBgColorForHeroes],
        ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
    )
    if (card.category == "darkHero") cssVars_arrays.push(
        ["--outerBgColor", otherDesignElements.outerBgColorForDarkHeroes],
        ["--innerBgColor", otherDesignElements.innerBgColorForDarkHeroes],
        ["--typeSecondAccentColor", otherDesignElements.borderColorForDarkHeroes]
    )
    if (["halfHero"].includes(card.category)) cssVars_arrays.push(
        ["--outerBgColor", designElementsByTypes.outerBgColorsForHalfHeroes[card.type]],
        ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
    )
    if (["multiHero"].includes(card.category)) cssVars_arrays.push(
        ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
    )
    cssVars_arrays.push(["--cardCurrentWidth", String(cardCurrentWidth) + "px"])
    cssVars_arrays.push(["--cardCurrentWidthWithoutPx", String(cardCurrentWidth)])
    const cssVars = Object.fromEntries(cssVars_arrays);



    // Construction du layout selon les catégories de cartes

    const reusableElements: Record<string, React.JSX.Element> = {
        family: <span className="family">{card.family ? `/${card.family}` : ""}</span>,
        starsContainer: (
            <div className={"starsContainer" + (explicitStarNb ? " explicitStarNb" : "")} style={{ "--nbStars": `"${card.stars}"` } as CSSProperties}>
                {[...Array(card.stars)].map((_, i) => (
                    <div key={i} className="star">
                        <img src="/cardDesignElements/star.png" alt="star" />
                    </div>
                ))}
            </div>),
        technicalMetadata: (
            <div className="technicalMetadata">
                <span className="copyright">&copy; 2020 Gricha </span>
                <span className="cardReference">{otherDesignElements.cardCollectionsAcronyms[card.collection]}-FR{String(card.id).padStart(3, "0")}</span>
            </div>),
    }

    const cardInnerLayout = <>
        <div className="topInfos">
            <div className="nameContainer">
                <span ref={prototypeCardName_ref} className="name" style={{ "--cardNameXScale": cardNameXScale } as any}>
                    {card.name}
                </span>
            </div>
            <div className="typeIcon charAsIcon">{designElementsByTypes.icons[card.type]}</div>
            {["field", ...heroesCategories].includes(card.category) &&
                <div className="categoryIcon charAsIcon">{otherDesignElements.categoryIcons[card.category]}</div>
            }
            {heroesCategories.includes(card.category) && reusableElements.family}
        </div>

        <div className="imgArea">
            <img className="artwork" src={`/cardArtworks/${card.id}.jpg`} alt="cardArtwork" />

            {monstresCategories.includes(card.category) && reusableElements.starsContainer}

            {heroesCategories.includes(card.category) && showTechnicalMetadata && reusableElements.technicalMetadata}
        </div>

        {monstresCategories.includes(card.category) && reusableElements.family}

        {[...monstresCategories, "halfHero", "multiHero"].includes(card.category) && <div className="descriptionContainer">
            <div className="description">
                {card.category == "fighter" && <div className="fighterInfos">
                    <p className="fighterLabel">COMBATTANT</p>
                    <div className="stats">
                        <div className="statContainer atk">
                            <span className="label">ATK</span>
                            <span className="stat atk">{card.baseAtk}</span>
                        </div>
                        <div className="statContainer def">
                            <span className="stat def">{card.baseDef}</span>
                            <span className="label">DEF</span>
                        </div>
                    </div>
                </div>}

                <p className="effects" style={{ overflow: canDescriptionOverflow ? "auto" : "hidden" }}>{card.description}</p>
            </div>
        </div>}

        {heroesCategories.includes(card.category) && <div className="statsAndStars">
            {reusableElements.starsContainer}

            <div className="stats">
                <div className="atk statContainer">
                    <span className="label">ATK</span>
                    <span className="stat atk">{card.baseAtk}</span>
                </div>
                <div className="def statContainer">
                    <span className="label">DEF</span>
                    <span className="stat def">{card.baseDef}</span>
                </div>
            </div>
        </div>}

        {monstresCategories.includes(card.category) && showTechnicalMetadata && <div className="technicalMetadata">
            <span className="cardReference">{otherDesignElements.cardCollectionsAcronyms[card.collection]}-FR{String(card.id).padStart(3, "0")}</span>
            <span className="copyright">&copy; 2020 Gricha </span>
        </div>}
    </>



    return (
        <div ref={prototypeCard_ref} className={`PrototypeCard ${card.category}` + (noMaxHeight ? " noMaxHeight" : "")} style={{ ...cssVars }}>
            {(["artefact", "fighter", "field"] as PrototypeCardCategories_Type[]).includes(card.category) && <div className="innerBg">
                {cardInnerLayout}
            </div>}

            {(["hero", "darkHero", "halfHero", "multiHero"] as PrototypeCardCategories_Type[]).includes(card.category) && <>
                {cardInnerLayout}
            </>}
        </div >
    )
}
