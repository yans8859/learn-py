import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./v7/V7App";
import "./v7/v7.css";
import "./fonts.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
