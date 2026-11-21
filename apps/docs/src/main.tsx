import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@a31labs/rax/styles.css";
import "./docs.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
