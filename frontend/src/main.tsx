import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/google-sans-flex";
import "material-symbols/rounded.css";
import "./styles/tokens.css";
import "./styles/ui.css";
import "./styles/app.css";
import App from "./App";
import AppProvider from "./state/AppProvider";

createRoot(document.getElementById("root")!).render(<StrictMode><AppProvider><App /></AppProvider></StrictMode>);
