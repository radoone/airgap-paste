import { createRoot } from "react-dom/client";
import EditorApp from "./EditorApp";
import { restorePairing } from "./pairing";
import "./styles.css";

const root = createRoot(document.getElementById("root")!);
restorePairing().then(() => root.render(<EditorApp />)).catch(() =>
  root.render(<p>Unable to check saved device identity. Allow site storage or clear editor site data and reload.</p>));
