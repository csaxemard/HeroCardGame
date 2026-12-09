export default class Utils {
    /** Use with import.meta.url */
    static getCurrentFilename = (url: string): string => (
        url
            .split("/").at(-1)
            ?.split("?")[0] || ""
    )
    static generateUUID = (): string => {
        // if (crypto?.randomUUID) return crypto.randomUUID();

        // Fallback RFC 4122 v4 (suffisant pour des IDs de jeu, pas pour de la crypto)
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === "x" ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }

    static arrayShuffle<T>(array: T[]): T[] {
        const a = [...array];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    /**
     * - Pause quelques temps sans pauser l'exécution du code (boutons etc)
     * - Usage : `await this.wait(3)` 
     * - Si la fonction appelant doit attendre, rends-la async et retourne Promise<sonReturnTypeNormal>
     * - Les appels de la fonction appelante doivent aussi être async ou utiliser .then
     */
    static wait = (seconds: number) => new Promise(resolve => setTimeout(resolve, seconds * 1000));
}