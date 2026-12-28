import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { COLORS } from "./art/tokens";
import "./art/fonts.css";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

document.body.style.background = COLORS.backdrop;

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
