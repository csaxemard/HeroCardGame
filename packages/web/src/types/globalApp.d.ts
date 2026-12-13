// --- App system types ---

export type Theme = "dark" | "light";


export type AppState = {
    // Constantes :
    appTitleBase: string,
    appVersion: string,
    // Mutables :
    currentTheme: Theme,
    headerHeight: string,
}

/** - Si pas besoin de data, mettre undefined comme paramètre de type */
export type SuccessResults<T = void> = (
    (T extends void ? { success: true } : { success: true; data: T })
    | { success: false, error: any[] | string }
)
