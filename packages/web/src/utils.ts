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
}