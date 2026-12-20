import { RouterProvider } from "react-router"
import "./App.css"
import router from "./router"
import { AppContext } from "./appContext"
import { useState } from "react";
import { getCurrentThemeInitialValue } from "./themes";
import type { AppState } from "@/Types/GlobalApp";
import { enableDragDropTouch } from '@dragdroptouch/drag-drop-touch';



export default function App() {
    const currentThemeInitialValue = getCurrentThemeInitialValue()

    // Enable drag and drop touch, to allow drag and drop for mobile too
    enableDragDropTouch();

    // --- App context defaults ---
    const [appState, setAppState] = useState<AppState>({
        // Constantes :
        appTitleBase: "Hero Card Game",
        appVersion: "0.3.25",
        // Mutables :
        currentTheme: currentThemeInitialValue,
        headerHeight: "10cqh",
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