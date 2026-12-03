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
    margin-top: 50px;
    padding: 15px;
    width: 100%;

    background-color: var(--bg);

    p {
        font-size: small;
        color: var(--textSub1);
    }
`