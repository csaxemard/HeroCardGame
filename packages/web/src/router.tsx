import { createBrowserRouter } from "react-router";

import Home from "./Views/Home";
import CardViewer from "./Views/Debug/DebugCatalog.tsx";
import Error404 from "./Views/Error404";
import Match from "./Components/Match/Match.tsx";
import Debug from "./Views/Debug/Debug.tsx";
// import MyDecks from "./Views/MyDecks.tsx";
import DebugViewCards from "./Views/Debug/DebugViewCards.tsx";
import DebugPrototypeMatch from "./Views/Debug/DebugPrototypeMatch.tsx";



const router = createBrowserRouter([
    { path: "/", Component: Home },
    { path: "/catalogue/:cardId?", Component: CardViewer, },
    // { path: "/decks", Component: MyDecks },
    { path: "/match", Component: Match },
    { path: "/debug", Component: Debug },
    { path: "/debug/view-cards", Component: DebugViewCards },
    { path: "/debug/prototype-match", Component: DebugPrototypeMatch },
    { path: "*", Component: Error404 },
], {})

export default router