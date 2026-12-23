import { useContext, type CSSProperties, type ReactNode } from "react"
import "./ClassicLayout.css";
import Header from "@/Components/WebsiteUI/Header"
import Footer from "@/Components/WebsiteUI/Footer"
import { AppContext } from "@/appContext";
import SvgSprites from "@/Components/WebsiteUI/SvgSprites";

interface Props {
    /** - (Default false) */ hideFooter?: boolean;
    headerIsHiddenByDefault?: boolean,
    children: ReactNode;
}



/**
 * - Un layout pour une page simple avec un header, du contenu et un footer
 * - Passe le appContext
 * - Props :
 *    - `headerIsHiddenByDefault?: boolean = false` : Prop drilled to Header
 *    - `hideFooter?: boolean = false` : Supprime le footer
 * - Children : Le contenu de la page
 *     - Commence par `<main.ComponentName>` si c'est une View  
 *     - Classes : centered (centré sur la page), fullheight (height: 100vh - headerHeight)
 */
export default function ClassicLayout({ headerIsHiddenByDefault = false, hideFooter = false, children }: Props) {
    // Context
    const appContext = useContext(AppContext)
    if (!appContext) throw new Error("useContext must be used within an AppProvider");
    const { appState } = appContext;



    return (
        <div id="App" className={"ClassicLayout " + appState.currentTheme} style={{ "--headerHeight": appState.headerHeight } as CSSProperties}>
            <div className="adaptiveArea">
                <Header headerIsHiddenByDefault={headerIsHiddenByDefault} />
                {children}
                {!hideFooter && <Footer />}
                <SvgSprites />

                <img className="bg" src="/images/bg-dew.jpg" alt="Background image, a picture of mount st helens" draggable="false" onContextMenu={e => e.preventDefault()} />
            </div>

        </div>
    )
}