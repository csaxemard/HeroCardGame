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

export type SuccessResultsStandard = { success: true } | { success: false, error: string | any[] }
