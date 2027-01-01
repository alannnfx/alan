import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "../styles/tokens.css";
import "../styles/site.css";
import "./gpu.css";
import GpuPage from "./GpuPage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GpuPage />
  </StrictMode>,
);
