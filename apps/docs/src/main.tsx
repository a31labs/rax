import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@a31labs/rax/styles.css";
import "./docs.css";
import { App } from "./App";

// The HTML is prerendered for crawlers and first paint, but the client renders fresh with createRoot instead of hydrateRoot:
// display settings come from localStorage and would not match the server markup, so hydration would only report mismatches.
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
