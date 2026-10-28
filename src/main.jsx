import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@fontsource-variable/baloo-bhaijaan-2";
import "@fontsource-variable/readex-pro";
import "@/styles/variables.css";
import "@/styles/base.css";
import "@/styles/buttons.css";

import App from "./App.jsx";
import { installImageFallback } from "@/utils/imageFallback.js";

installImageFallback();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
