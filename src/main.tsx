import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { reloadForNewVersion } from "./lib/chunkReload";

// O Vite avisa quando um ficheiro de uma página já não existe (versão nova
// publicada). Recarregar uma vez apanha a versão nova sem mostrar erro.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadForNewVersion()) event.preventDefault();
});

createRoot(document.getElementById("root")!).render(<App />);
