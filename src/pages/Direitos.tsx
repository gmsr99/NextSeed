// I-13 → I-46: "Direitos e deveres" passou a guia dentro do espaço "Lei e escola"
// do Fórum (src/components/forum/DireitosGuia.tsx). Este endereço continua a
// funcionar para quem o guardou.
import { Navigate } from "react-router-dom";

export default function Direitos() {
  return <Navigate to="/forum?espaco=lei-e-escola&guia=1" replace />;
}
