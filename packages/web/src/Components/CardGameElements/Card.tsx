import type { Card_Type, CardCategories, CardTypes } from "@/Types/CardGameElements"
import "./Card.css"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { cards } from "@/Core/CardGameElements/allCards";



export interface CardProps {
    /** - La carte à afficher */ card: Card_Type | undefined,
    /** - (default false) Affiche la carte en face cachée */ isFaceDown?: boolean,
    /** - (default {}) Pour ajouter des CssVars par exemple */ customStyle?: CSSProperties,
    /** - (default {}) Ajoute des options concernant l'apparence de la carte */
    appearanceOptions?: {
        /** - (default false) Permet de scroller la description pour afficher tout le texte */ canDescriptionOverflow?: boolean,
        /** - (default false) Affiche la référence de la carte et le copyright */ showTechnicalMetadata?: boolean,
        /** - (default false) Permet à la carte de dépasser le container
         *    - (Si on veut l'overflow par exemple, comme dans le design du cimetière) */ noMaxHeight?: boolean,
        /** - (default false) Affiche clairement le nombre d'étoiles sur la carte */ explicitStarNb?: boolean,
    }
}

type ContentProps = CardProps & { card: Card_Type }


/**
 * ### Card
 * - Affiche une carte du jeu, avec ses informations
 * - Card prend toujours 100% height ou width. bien s'assurer que son parent a un width et height bien définis
 * - Note : Les images des works sont référencées par l'id des cartes (Exemple : 1.jpg)
 */
export default function Card(props: CardProps) {
    // Validation

    if (props.card == undefined) {
        alert("Erreur : Tentative d'affichage d'une carte inexistante.\n[Card.tsx]")
        console.error(`Erreur : Tentative d'affichage d'une carte inexistante.\n[Card.tsx]\n\ncard :\n`, props.card)
        return (<div className={"Card"} data-error>Erreur : Pas de carte ici</div>)
    };

    return <Content {...props} card={props.card} />
}



/**
 * Je mets la validation dans le composant parent qui retourne Content
 * Pour respecter la règle des hooks qui ne doivent pas être après un if qui return
 */
function Content({
    card,
    isFaceDown = false,
    customStyle = {},
    appearanceOptions: {
        canDescriptionOverflow = false,
        showTechnicalMetadata = false,
        noMaxHeight = false,
        explicitStarNb = false,
    } = {},
}: ContentProps) {
    // --- Functions ---

    function createColorsCssVars(
        monstresCategories: CardCategories[],
        designElementsByTypes: Record<string, Record<CardTypes, string>>,
        otherDesignElementsColors: Record<any, any>
    ): CSSProperties {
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
            ["--outerBgColor", otherDesignElementsColors.outerBgColorForHeroes],
            ["--innerBgColor", otherDesignElementsColors.innerBgColorForHeroes],
            ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
        )
        if (card.category == "darkHero") cssVars_arrays.push(
            ["--outerBgColor", otherDesignElementsColors.outerBgColorForDarkHeroes],
            ["--innerBgColor", otherDesignElementsColors.innerBgColorForDarkHeroes],
            ["--typeSecondAccentColor", otherDesignElementsColors.borderColorForDarkHeroes]
        )
        if (["halfHero"].includes(card.category)) cssVars_arrays.push(
            ["--outerBgColor", designElementsByTypes.outerBgColorsForHalfHeroes[card.type]],
            ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
        )
        if (["multiHero"].includes(card.category)) cssVars_arrays.push(
            ["--typeSecondAccentColor", designElementsByTypes.SecondAccentColorsForHeroes[card.type]]
        )

        return Object.fromEntries(cssVars_arrays);
    }

    function createCardInnerLayout(
        monstresCategories: CardCategories[],
        heroesCategories: CardCategories[],
        typesIcons: Record<CardTypes, string>,
    ): JSX.Element {
        function getStatClass(curr: number | "?" | undefined, base: number | "?" | undefined): string {
            if (typeof curr !== "number" || typeof base !== "number") return ""
            return curr > base ? " increased" : curr < base ? " decreased" : ""
        }

        
        
        const categoryIcons = { artefact: "", champion: "", fighter: "", darkHero: "⏾", halfHero: "◐", hero: "✶", multiHero: "⭐", field: "✧" }

        const reusableElements: Record<string, React.JSX.Element> = {
            family: <span className="family">{card.family ? `/${card.family}` : ""}</span>,
            // family:
            // <svg className="family">
            //     <text x="2" y="10" textAnchor="start" dominantBaseline="middle">
            //         {card.family ? `/${card.family}` : ""}
            //     </text>
            // </svg>,
            starsContainer: (
                <div className={"starsContainer" + (explicitStarNb ? " explicitStarNb" : "")} style={{ "--nbStars": `"${card.stars}"` } as CSSProperties}>
                    {[...Array(card.stars)].map((_, i) => (
                        <div key={i} className="star">
                            <img src="/images/cardDesignElements/star.png" alt="star" draggable="false" />
                        </div>
                    ))}
                </div>),
            technicalMetadata: (
                <div className="technicalMetadata">
                    <span className="copyright">&copy; 2020 Gricha </span>
                    <span className="cardReference">{card.collection}-FR{String(card.id).padStart(3, "0")}</span>
                </div>),
        }

        

        const baseCard = {...cards[card.id]}
        if (!baseCard) throw new Error(`[Card] L'id ${card.id} ne correspond à aucune carte`)

        const atkClass = getStatClass(card.atk, baseCard.atk)
        const defClass = getStatClass(card.def, baseCard.def)
                      


        const cardInnerLayout = <>
            <div className="topInfos">
                <div className="nameContainer">
                    <span ref={cardName_ref} className="name" style={{ "--cardNameXScale": cardNameXScale } as any}>
                        {card.name}
                    </span>
                </div>
                <div className="typeIcon charAsIcon">{typesIcons[card.type]}</div>
                {["field", ...heroesCategories].includes(card.category) &&
                    <div className="categoryIcon charAsIcon">{categoryIcons[card.category]}</div>
                }
                {heroesCategories.includes(card.category) && reusableElements.family}
            </div>

            <div className="imgArea">
                <img className="artwork" src={`/images/cardArtworks/${card.id}.jpg`} alt="work" draggable="false" />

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
                                <span className={"stat atk" + atkClass}>{card.atk}</span>
                            </div>
                            <div className="statContainer def">
                                <span className={"stat def" + defClass}>{card.def}</span>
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
                        <span className={"stat atk" + atkClass}>{card.atk}</span>
                    </div>
                    <div className="def statContainer">
                        <span className="label">DEF</span>
                        <span className={"stat def" + defClass}>{card.def}</span>
                    </div>
                </div>
            </div>}

            {monstresCategories.includes(card.category) && showTechnicalMetadata && <div className="technicalMetadata">
                <span className="cardReference">{[card.collection]}-FR{String(card.id).padStart(3, "0")}</span>
                <span className="copyright">&copy; 2020 Gricha </span>
            </div>}
        </>


        return <>
            {(monstresCategories).includes(card.category)
                && <div className="innerBg">
                    {cardInnerLayout}
                </div>
            }

            {(heroesCategories).includes(card.category)
                && <>
                    {cardInnerLayout}
                </>
            }
        </>
    }



    // --- Hooks ---

    // Calcul dynamique de la taille de la carte, et de la taille du nom de la carte (uses Hook) 

    const card_ref = useRef<HTMLDivElement | null>(null)
    const cardName_ref = useRef<HTMLSpanElement | null>(null)
    const [cardCurrentWidth, set_cardCurrentWidth] = useState<number>(0) // Default 0 makes text invisible while correct cardCurrentWidth is not rendered
    const [cardNameXScale, set_cardNameXScale] = useState<number | undefined>(0)

    useEffect(() => {
        // Au montage et à chaque fois que la height de div.card change, update cardCurrentWidth
        if (!card_ref.current) return;

        const observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                // getBoundingClientRect includes Motion transforms; borderBoxSize reports the layout width.
                const borderBox = entry.borderBoxSize[0];
                set_cardCurrentWidth(borderBox?.inlineSize ?? entry.contentRect.width);
            }
        })

        observer.observe(card_ref.current, { box: "border-box" })
        return () => observer.disconnect()
    }, [card.id])

    useLayoutEffect(() => {
        // Au montage et à chaque fois que le nom de la carte change,
        // Calcule la taille du nom pour qu'il soit entièrement visible s'il est trop long
        const el = cardName_ref.current;
        const parent = el?.parentElement;
        if (!el || !parent) return;

        const textWidth = el.scrollWidth;
        const containerWidth = parent.offsetWidth;
        if (!textWidth || !containerWidth) return;
        set_cardNameXScale(Math.min(containerWidth / textWidth, 1));
    }, [card.name, cardCurrentWidth, isFaceDown]);

    const cardCurrentWidthCssVars = { "--cardCurrentWidth": String(cardCurrentWidth) + "px" } as CSSProperties



    // --- JSX ---

    const monstresCategories: CardCategories[] = ["artefact", "field", "fighter"]
    const heroesCategories: CardCategories[] = ["hero", "darkHero", "halfHero", "multiHero"]

    let classes = ("Card" + (noMaxHeight ? " noMaxHeight" : ""));
    let styles: CSSProperties = { ...customStyle, ...cardCurrentWidthCssVars };
    let content: JSX.Element;

    if (isFaceDown) {
        // isFaceDown cardBack image
        const isExtraDeck = heroesCategories.includes(card.category)
        const imgSrc = "/images/cardBacks/" + (isExtraDeck ? "heroExtraCardBack-w1000.png" : "cardBack-w1000.png")
        classes += " isFaceDown"
        // + (isExtraDeck ? " isExtraDeck" : "")

        content = <img className="cardBack" draggable="false" src={imgSrc} />
    } else {
        const designElementsByTypes: Record<string, Record<CardTypes, string>> = {
            icons: { "water": "🌊", fire: "🔥", force: "⚔️", magic: "🌀", multicolored: "🌈", plant: "🌳", wind: "🪽" },
            mainAccentColors: { water: "#01356f", fire: "#880101", force: "#652b02", magic: "#430731", multicolored: "#74a9d0", plant: "#185501", wind: "#c66a00" },
            outerBgColors: { water: "#00162f", fire: "#5d1515", force: "#321000", magic: "#320d27", multicolored: "#644ba9", plant: "#0c2b01", wind: "#844800" },
            innerBgColorsGradientStart: { water: "#497cb6", fire: "#cb4141", force: "#b77647", magic: "#a45f8f", multicolored: "#ff90fb", plant: "#4b992c", wind: "#d09a00" },
            innerBgColorsGradientEnd: { water: "#032654", fire: "#430001", force: "#652b02", magic: "#3d042a", multicolored: "#77a8db", plant: "#124100", wind: "#9f6600" },

            // SecondAccentColorsForHeroes: { water: "#03162d", fire: "#2b0102", force: "#652b02", magic: "#190011", multicolored: "#74a9d0", plant: "#082200", wind: "#a96702" },   // prev colors pipettées des fullCards
            SecondAccentColorsForHeroes: { water: "#0a4790", fire: "#90292b", force: "#6d3c02", magic: "#7c0857", multicolored: "#74a9d0", plant: "#154a05", wind: "#a96702" },    // My custom colors
            SecondAccentColorsForDarkHeroes: { water: "", fire: "", force: "", magic: "#5d0b45", multicolored: "", plant: "", wind: "" },
            outerBgColorsForHalfHeroes: { water: "#9bb5d2", fire: "#d6adad", force: "#c8a489", magic: "#d9afcc", multicolored: "#c7d4ed", plant: "#c8ecb9", wind: "#e0d3b0" },
        };
        const otherDesignElementsColors = {
            outerBgColorForHeroes: "#ccc",
            innerBgColorForHeroes: "#c7c7c7",
            outerBgColorForDarkHeroes: "#111",
            innerBgColorForDarkHeroes: "#050504",
            borderColorForDarkHeroes: "#010101",
            outerBgColorForMultiHeroes: "#ccc",
        }

        classes += ` ${card.category}`

        styles = { ...styles, ...createColorsCssVars(monstresCategories, designElementsByTypes, otherDesignElementsColors) }


        // Construction du layout selon les catégories de cartes
        content = createCardInnerLayout(monstresCategories, heroesCategories, designElementsByTypes.icons);
    }



    return <div ref={card_ref} className={classes} style={styles}>{content}</div>
}
