import type { Message } from "@/Types/Match";



/**
 * - Store observable des messages de log d'un match.
 * - Un store par match (pas de singleton de module) : instancier dans le composant parent et injecter dans `MatchManager`.
 * - `addLog` crée un nouveau tableau (immutabilité requise par `useSyncExternalStore`).
 *
 * #### Explications
 * - Permet d'éviter de re-render l'ui entière de match à chaque fois qu'on log
 * - A la place on re-render seulement le Composant InfosBox
 * - Ce qui trigger le re-render c'est addMatchLog, l'équivalent du emit du matchManager (il appelle tous les callbacks des listeners subscribed)
 * - Et le snapshot c'est _messages (la variable que useSyncExternalStore vérifie pour voir s'il y a eu un changement)
 * 
 * #### Usage
 * ```tsx
 * const logStore = new MatchLogStore();
 * logStore.add("Début de la partie");
 * const messages = useSyncExternalStore(logStore.subscribe, logStore.getSnapshot);
 * ```
 */
export class MatchLogStore {
    private _messages: Message[] = [];
    private _listeners = new Set<() => void>();
    private _nextId: number = 0;
    
    subscribe = (cb: () => void) => { this._listeners.add(cb); return () => this._listeners.delete(cb); };

    getSnapshot = () => this._messages;
    
    addLog = (text: string, isCentered = false) => {
        this._messages = [...this._messages, { id: this._nextId++, text, isCentered }];
        this._listeners.forEach(l => l());
    };
}