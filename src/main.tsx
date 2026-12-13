import { createRoot } from "react-dom/client";
import "./style.css";
import { App } from "./App";
const root = document.getElementById("root");
if (!root) throw new Error("Portfolio root element is missing");
createRoot(root).render(<App />);
