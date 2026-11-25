import { RouterProvider } from "react-router"
import "./App.css"
import router from "./router"
import { AppContext } from "./AppContext"
import { useEffect, useState } from "react";
import { getCurrentThemeInitialValue } from "./themes";
import type { AppState } from "./types";


// App.tsx
export default function App() {
    const currentThemeInitialValue = getCurrentThemeInitialValue()

    // --- App context defaults ---
    const [appState, setAppState] = useState<AppState>({
        // Constantes :
        appTitleBase: "Hero Card Game",
        appVersion: "0.3.8",
        // Mutables :
        currentTheme: currentThemeInitialValue,
        headerHeight: "70px",
    });
    
    const utils = {
        /**
         * - Exemple d'utilisation dans un composant View :
         * ```tsx
         * useEffect(() => {
         *    setPageTitle("Accueil")
         * }, [])
         * ```
         */
        setPageTitle: (newTitle: string) => {
            document.title = `${newTitle} | ${appState.appTitleBase}`
        }
    }



    return (
        <AppContext value={{ appState, setAppState, utils }}>
            <RouterProvider router={router} />
        </AppContext>
    );
}