import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@a31labs/rax/styles.css";
import "./docs.css";
import { App } from "./App";
import { HomeCatalog, resolve } from "./registry";

// The HTML is prerendered for crawlers and first paint, but the client renders fresh with createRoot instead of hydrateRoot:
// display settings come from localStorage and would not match the server markup, so hydration would only report mismatches.
// Loads the current page's chunk first, so the first render replaces the prerendered markup without an empty frame.
const render = () => createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
const { page } = resolve(location.pathname, location.hash);
(page ? page.Component : HomeCatalog).preload().then(render, render); // on a failed load the error boundary takes over
