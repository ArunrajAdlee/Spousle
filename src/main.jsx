import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import { applyTheme, getTheme } from "./theme";

applyTheme(getTheme()); // before the first render, so there's no flash of the wrong theme

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
