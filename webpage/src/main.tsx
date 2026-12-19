import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Discard the previous plaintext credential before loading any optional analytics.
try { localStorage.removeItem("airgap_pairing_token"); localStorage.removeItem("airgap_client_id"); } catch {}
if (/^\/(app(\/.*)?|editor\.html)$/.test(location.pathname)) {
  location.replace(import.meta.env.DEV ? "/editor.html" : "https://airgap-paste-editor.web.app/");
} else createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
