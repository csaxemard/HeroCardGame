import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import "./Card.css"
import type { ZonesNames } from "@/types/match"



interface Props {
    /** - (default false) Affiche un cardBack différent */ isExtraDeck?: boolean,
    /** - (default false) Permet à la carte de dépasser le container
     *    - (Si on veut l'overflow par exemple, comme dans le design du cimetière) */ noMaxHeight?: boolean,
    /** - Pour ajouter des CssVars par exemple */ style?: CSSProperties,
    /** - Ajoute une légère rotation à la carte, pour plus de naturel */ randomRotate?: boolean,
    /** - Permet de calculer le transform si la carte est dans un groupe de cartes dans sa zone */ cardIndexInZone?: number | undefined,
        /** - Permet d'avoir un deisgn différent si la carte est dans deck ou cimetière par exemple */ zone?: string | undefined,

}


/**
 * Affiche une carte face cachée, avec une image pour le cardBack
 * - Classes from js :
 *     - zone
 *     - p1 ou p2
 *     - zoneNames
 *     - hasCard
 *     - hasSeveralCard
 *     - isFightingZoneType
 *     - isGyZoneType
 *     - isDeckZoneType
 *     - zoneNames + Zone (eg exDeckZone)

 * - CssVars from js :
 *     - cardIndexInZone
 *     - randomRotate

 */
export default function FaceDownCard({
    isExtraDeck = false,
    noMaxHeight = false,
    style = {},
    randomRotate = false,
    cardIndexInZone = undefined,
    zone = undefined,

}: Props) {
    // Calcul dynamique de cardWidth


    const card_ref = useRef<HTMLDivElement | null>(null)
    const [cardCurrentWidth, set_cardCurrentWidth] = useState<number>(0) // Default 0 makes text invisible while correct cardCurrentWidth is not rendered

    useLayoutEffect(() => {
        // Au montage et à chaque fois que la height de div.card change, update cardCurrentWidth
        if (!card_ref.current) return;

        const observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                set_cardCurrentWidth(entry.target.getBoundingClientRect().width);
            }
        })

        observer.observe(card_ref.current)
        return () => observer.disconnect()
    }, [])


    const imgSrc = "/cardBacks/" + (isExtraDeck ? "heroExtraCardBack-w1000.png" : "cardBack-w1000.png")

    // randomRotate
    const randomRotateMinMax = 5
    const randomRotateStyle: CSSProperties = (
        randomRotate
            ? { "--randomRotate": Math.floor(Math.random() * (randomRotateMinMax - -randomRotateMinMax + 1)) + -randomRotateMinMax + "deg" } as CSSProperties
            : {}
    )



    // cardIndexInZone
    let cardIndexInZoneStyle: CSSProperties = {};
    if (cardIndexInZone !== undefined) cardIndexInZoneStyle = { "--cardIndexInZone": String(cardIndexInZone) } as CSSProperties



    return (
        <div
            ref={card_ref}
            className={(
                `FaceDownCard Card`
                + (noMaxHeight ? " noMaxHeight" : "")
                + (randomRotate ? " randomRotate" : "")
                + (cardIndexInZone !== undefined ? " isInCardGroupInZone" : "")
                + (zone !== undefined ? ` ${zone}` : "")
            )}
            style={{
                ...style,
                ...randomRotateStyle,
                ...cardIndexInZoneStyle,
                "--cardCurrentWidth": String(cardCurrentWidth) + "px",
                "--cardCurrentWidthWithoutPx": String(cardCurrentWidth)
            } as CSSProperties}
        >
            <img className="cardBack" src={imgSrc} />
        </div >
    )
}