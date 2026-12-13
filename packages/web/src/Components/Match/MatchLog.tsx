import type { MatchLogStore } from "@/Core/Match/matchLogStore";
import { useSyncExternalStore, useRef, useEffect } from "react";

/**
 * - Affiche l'historique des messages du match.
 * - Lit les messages depuis un `MatchLogStore` via `useSyncExternalStore` : Seuls MatchLog re-render, pas Board.
 * - Scroll automatiquement vers le bas à chaque nouveau message.
 *
 * #### Props
 * - `store` : store observable contenant les messages (`subscribe`, `getSnapshot`, `add`)
 *
 * #### Usage
 * ```tsx
 * const logStore = useMemo(() => new MatchLogStore(), []);
 * <MatchLog store={logStore} />
 * ```
 */
export default function MatchLog({ store }: { store: MatchLogStore }) {
    const messages = useSyncExternalStore(store.subscribe, store.getSnapshot);
    const scrollContainerRef = useRef<HTMLDivElement>(null);   // Ref pour accéder directement au DOM du conteneur scrollable

    useEffect(() => {
        if (scrollContainerRef.current) {
            // scrollContainerRef.current.scrollTop = 0; // Force le scroll tout en haut
            scrollContainerRef.current.scrollTo(0, scrollContainerRef.current.scrollHeight); // Force le scroll tout en bas
        }
    }, [messages]);

    return (
        <div className="MatchLog">
            <div className="log-header">Historique</div>

            <div className="messages" ref={scrollContainerRef}>
                {messages.map(msg => (
                    <div key={msg.id} className={"message animateFadeInDownward" + (msg.isCentered ? " textCentered" : "")}>
                        {msg.text}
                    </div>
                ))}
            </div>
        </div >
    );
}
