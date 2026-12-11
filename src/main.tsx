import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { reloadForNewVersion } from "./lib/chunkReload";
import { captureOrigin } from "./lib/origin";

// O Vite avisa quando um ficheiro de uma página já não existe (versão nova
// publicada). Recarregar uma vez apanha a versão nova sem mostrar erro.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadForNewVersion()) event.preventDefault();
});

// I-57: código de origem (/r/CODIGO ou ?origem=) guardado até ao registo
try {
  const next = captureOrigin(window.location);
  if (next) window.history.replaceState(null, "", next);
} catch { /* nunca impede a app de abrir */ }

createRoot(document.getElementById("root")!).render(<App />);
