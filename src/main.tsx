import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Buffer } from "buffer";
import { ColorModeProvider } from "./theme/ColorModeProvider";
import "./theme/typography.css";
import "./styles/prism.css";
import "./styles/motion.css";
import App from "./App.tsx";

// Polyfill Buffer for browser compatibility with gray-matter
window.Buffer = Buffer;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ColorModeProvider>
      <App />
    </ColorModeProvider>
  </StrictMode>,
);
