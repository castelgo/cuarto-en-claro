import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/figtree";
import "@/core/theme/theme.styles.css";
import { App } from "@/app";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
