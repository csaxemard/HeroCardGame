export default class Utils {
    /** Use with import.meta.url */
    static getCurrentFilename = (url: string): string => (
        url
            .split("/").at(-1)
            ?.split("?")[0] || ""
    )
    static generateUUID = (): string => (crypto.randomUUID())
}