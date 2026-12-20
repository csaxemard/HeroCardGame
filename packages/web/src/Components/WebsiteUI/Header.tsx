import { Link, NavLink } from "react-router"
import "./Header.css"
import { updateThemeInLocalStorage } from "@/themes";
import { useContext, useEffect, useState, type CSSProperties } from "react";
import { AppContext } from "@/appContext";
import type { AppState } from "@/Types/GlobalApp";



/**
 * 
 * - Props :
 *     - `headerIsHiddenByDefault?: boolean = false`
 */
export default function Header({ headerIsHiddenByDefault = false }) {
    // Functions :
    // function switchTheme() {
    //     if (appState.currentTheme == "light") {
    //         setAppState((prev: AppState): AppState => ({ ...prev, currentTheme: "dark" }))
    //     } else {
    //         setAppState((prev: AppState): AppState => ({ ...prev, currentTheme: "light" }))
    //     }
    // }

    function openDrawer(event: React.SyntheticEvent) {
        // Hide all navDrawers
        document.querySelectorAll(`.navDrawer`).forEach(drawer => {
            const navDrawerContainer: HTMLElement | null = (event.target as HTMLElement).closest(".navDrawer-container");
            delete navDrawerContainer?.dataset.isHovered
            drawer.classList.add("hidden")
        });

        const navDrawerContainer: HTMLElement | null = (event.target as HTMLElement).closest(".navDrawer-container");
        const navDrawer = (event.target as HTMLElement).closest(".navDrawer-container")?.querySelector(".navDrawer")

        if (navDrawerContainer) {
            navDrawerContainer.dataset.isHovered = "true"
        }

        navDrawer?.classList.remove("hidden")
    }

    function closeDrawer(event: React.SyntheticEvent) {
        const navDrawerContainer: HTMLElement | null = (event.target as HTMLElement).closest(".navDrawer-container");
        const navDrawer = (event.target as HTMLElement).closest(".navDrawer-container")?.querySelector(".navDrawer")

        delete navDrawerContainer?.dataset.isHovered

        setTimeout(() => {
            if (navDrawerContainer?.dataset.isHovered !== "true") {
                navDrawer?.classList.add("hidden")
            }
        }, 200);
    }

    function hideHeader() {
        setAppState((prev: AppState): AppState => ({ ...prev, headerHeight: (headerIsHidden ? "10cqh" : "0cqh") }))
        set_headerIsHidden(!headerIsHidden)
    }

    function toggleFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen()
            set_fullscreenIsOn(false)
            return;
        }
        else document.querySelector(`body`)?.requestFullscreen()
        set_fullscreenIsOn(true)
    }

    function closeMobileMenu() {
        setMobileMenuOpen(false);
    }



    // --- Logic ---

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [fullscreenIsOn, set_fullscreenIsOn] = useState(false);

    // Context
    const appContext = useContext(AppContext)
    if (!appContext) throw new Error("useContext must be used within an AppProvider");
    const { appState, setAppState } = appContext;

    // useEffect for switchTheme
    useEffect(() => {
        // La nouvelle valeur de appState.currentTheme n'est pas diponible immédiatement après l'avoir changée dans switchThem
        // elle l'est au prochain render. Donc useEffect dans le body du composant
        updateThemeInLocalStorage(appState.currentTheme)
    }, [appState]);


    // Manage hiding header
    const [headerIsHidden, set_headerIsHidden] = useState(headerIsHiddenByDefault)



    return (
        <div className={"Header " + appState.currentTheme}
            style={{ "--hideHeaderButtonPaddingTop": headerIsHidden ? 2.5 : 1 } as CSSProperties}
        >
            <header className={"" + (headerIsHidden ? " headerIsHidden" : "")}>
                <Link to="/" className="appLogoLink">Hero Card Game</Link>

                <button
                    className={`hamburgerMenu ${mobileMenuOpen ? 'open' : ''}`}
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    type="button"
                    aria-label="Toggle mobile menu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <nav className={`navbar ${mobileMenuOpen ? 'open' : ''}`}>
                    {/* <button className="charAsIcon themeSwitch" type="button" role="switch"
                        onClick={switchTheme}
                        title="Activer / Désactiver le mode sombre">
                        {appState.currentTheme == "light" ? "🌙" : "🔆"}
                    </button> */}

                    <div className="navDrawer-container" onMouseLeave={closeDrawer} onMouseEnter={openDrawer}>
                        <NavLink to={"/debug/match"} className="navDrawerHandle navLink">
                            <span className="category">Match</span>
                            <span className="charAsIcon dropdownIcon"> ▿</span>
                        </NavLink>
                        <ul className={`navDrawer hidden`}>
                            <NavLink to={"/debug/match"} className="navLink navDrawerItem">Match</NavLink>
                            <NavLink to={"/debug/view-cards"} className="navLink navDrawerItem">View cards</NavLink>
                            <NavLink to={"/debug/catalog/45"} className="navLink navDrawerItem">Catalogue</NavLink>
                        </ul>
                    </div>
                    {/* <NavLink to={"/catalogue/1"} className="navLink navDrawerItem" onClick={closeMobileMenu}>Catalogue</NavLink> */}
                    {/* <NavLink to={"/decks"} className="navLink navDrawerItem" onClick={closeMobileMenu}>Mes decks</NavLink> */}
                    {/* <NavLink to={"/match"} className="navLink navDrawerItem" onClick={closeMobileMenu}>Match</NavLink> */}
                    <NavLink to="/" className="navLink navDrawerItem" onClick={closeMobileMenu}>Accueil</NavLink>

                    {/* <div className="hideHeaderBtnPlaceholder"></div> */}
            <button className={"fullscreen charAsIcon" + (fullscreenIsOn ? " fullscreen" : "")} title="Activer / Désactiver le mode plein écran" onClick={() => toggleFullscreen()}>{fullscreenIsOn ? "◱" : "⛶"}</button>
                    <div className="hideHeaderBtnPlaceholder"></div>
                </nav >
            </header >
            <button className={"hideHeader charAsIcon" + (headerIsHidden ? " headerIsHidden" : "")} title="Afficher / Masquer le bandeau de navigation" onClick={() => hideHeader()}>{headerIsHidden ? "▽" : "△"}</button>
        </div>
    )
}

