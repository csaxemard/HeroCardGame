import { AppContext } from "@/appContext"
import { useContext } from "react";
import styled from "styled-components"

export default function Footer() {
    const appContext = useContext(AppContext)
    if (!appContext) throw new Error("useContext must be used within an AppProvider");
    const { appState } = appContext;
    return (
        <StyledFooter>
            <p>{"© 2026 Hero Card Game. v" + appState.appVersion} </p>
        </StyledFooter>
    )
}


const StyledFooter = styled.footer`
    /* prov */
    position: absolute;
    bottom: 0;
    /* /prov */

    font-size: var(--_16pxInCqw);
    
    margin-top: var(--_50pxInCqw);
    padding: var(--_15pxInCqw);
    width: 100%;

    /* background-color: var(--bg); */

    p {
        font-size: .8em;
        color: var(--textSub1);
    }
`