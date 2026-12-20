import React from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import App from "./App";
import { initSentry } from "./sentry";
import "./styles.css";

initSentry();
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const root = createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    {url ? <ConvexProvider client={new ConvexReactClient(url)}><App /></ConvexProvider> : <App />}
  </React.StrictMode>,
);
