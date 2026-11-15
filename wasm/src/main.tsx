import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter-tight";
import { App } from "./App.js";
import { applyTheme } from "./lib/theme.js";
import "./styles/global.css";

applyTheme();
const root = document.getElementById("root");
if (!root) throw new Error("Missing root element.");
createRoot(root).render(<App />);
