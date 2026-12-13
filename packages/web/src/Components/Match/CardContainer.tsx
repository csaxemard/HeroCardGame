import { useMemo, type CSSProperties } from "react";
import Card, { type CardProps } from "../CardGameElements/Card";

/**
 * - Wrapper pour Card, permet de styliser ou d'intéragir avec le composant sans lui passer plein de props ou de styles
 */
export default function CardContainer({
    cardProps,
    indexInZone,
    randomRotate = false,
    callbackOnDragStart = () => { },
    callbackOnDragEnd = () => { },
    cb_OnClick = () => { },
    cb_onRClick = () => { },
}: {
    /** - Les props à drill au composant Card */ cardProps: CardProps,
    /** - Permet de donner un style différent si zone hasSeveralCards */ indexInZone?: number | undefined,
    /** - (default false) Ajoute une légère rotation au CardContainer, pour plus de naturel */ randomRotate?: boolean,
    /** - (default empty callback) callback exécuté quand cardContainer onDragStart */ callbackOnDragStart?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onDragEnd */ callbackOnDragEnd?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onClick. Déjà event.preventDefault() */ cb_OnClick?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onContextMenu. Déjà event.preventDefault() */ cb_onRClick?: () => void,
}) {
    // randomRotate (uses hook)
    const randomRotateMinMax = 5
    const randomRotateCssVars = useMemo(() => (
        randomRotate ?
            { "--randomRotate": Math.floor(Math.random() * (randomRotateMinMax - -randomRotateMinMax + 1)) + -randomRotateMinMax + "deg" } as CSSProperties
            : {}
    ), [randomRotate]);

    return (
        <div
            className={"CardContainer" + (randomRotate ? " randomRotate" : "")}
            style={{ ...randomRotateCssVars, "--indexInZone": indexInZone } as CSSProperties}
            draggable
            onDragStart={callbackOnDragStart}
            onDragEnd={callbackOnDragEnd}
            onClick={e=> {e.preventDefault(); cb_OnClick()}}
            onContextMenu={e=> {e.preventDefault(); cb_onRClick()}}
        >
            <Card {...cardProps}></Card>
        </div >
    )
}
