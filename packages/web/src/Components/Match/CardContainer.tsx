import { useMemo, useRef, type CSSProperties } from "react";
import Card, { type CardProps } from "../CardGameElements/Card";
import { motion } from "motion/react";
import type { ZonesNames } from "@/Types/Match";
import type MatchManager from "@/Core/Match/matchManager";

/**
 * - Wrapper pour Card, permet de styliser ou d'intéragir avec le composant sans lui passer plein de props ou de styles
 */
export default function CardContainer({
    matchM,
    cardUuid = "",
    cardProps,
    customStyle = {},
    zone,
    indexInZone,
    randomRotate = false,
    callbackOnDragStart = () => { },
    callbackOnDragEnd = () => { },
    cb_OnClick = () => { },
    cb_onRClick = () => { },
}: {
    matchM: MatchManager,
    /** - (Default "") L'uuid de la cardInstance */ cardUuid?: string,
    /** - Les props à drill au composant Card */ cardProps: CardProps,
    customStyle?: CSSProperties,

    /** - La zone qui contient cette carte */ zone?: ZonesNames | "modalChooseCards",
    /** - Permet de donner un style différent si zone hasSeveralCards */ indexInZone?: number | undefined,
    /** - (default false) Ajoute une légère rotation au CardContainer, pour plus de naturel */ randomRotate?: boolean,
    /** - (default empty callback) callback exécuté quand cardContainer onDragStart */ callbackOnDragStart?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onDragEnd */ callbackOnDragEnd?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onClick. Déjà event.preventDefault() */ cb_OnClick?: () => void,
    /** - (default empty callback) callback exécuté quand cardContainer onContextMenu. Déjà event.preventDefault() */ cb_onRClick?: () => void,
}) {
    const cardContainerRef = useRef<HTMLDivElement>(null);

    // randomRotate (uses hook)
    const randomRotateMinMax = 5
    const randomRotateCssVars = useMemo(() => (
        randomRotate ?
            { "--randomRotate": Math.floor(Math.random() * (randomRotateMinMax - -randomRotateMinMax + 1)) + -randomRotateMinMax + "deg" } as CSSProperties
            : {}
    ), [randomRotate]);

    return (
        <motion.div
            ref={cardContainerRef}
            className={"CardContainer" + (randomRotate ? " randomRotate" : "")}
            style={{ ...randomRotateCssVars, "--indexInZone": indexInZone, ...customStyle } as CSSProperties}
            draggable
            onDragStart={callbackOnDragStart}
            onDragEnd={callbackOnDragEnd}
            // onLayoutAnimationStart={() => setHandOverflowDuringAnimation(true)}
            // onLayoutAnimationComplete={() => setHandOverflowDuringAnimation(false)}
            onClick={e => { e.preventDefault(); cb_OnClick() }}
            onContextMenu={e => { e.preventDefault(); cb_onRClick() }}

            layoutId={cardUuid}
            layout
            initial={false}
            // transition={{ type: "spring", stiffness: 500, damping: 50, duration: .3 }}
            transition={{ type: "tween", duration: .3, ease: zone == "hero" ? "backIn" : "easeOut", delay: (zone == "hand" && matchM.justDrewCardByClic ) ? .3 : 0 }}

        >
            <Card {...cardProps}></Card>
        </motion.div>

    )
}
