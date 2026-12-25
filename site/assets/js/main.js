/** Punto de entrada: conecta la elección de capa con el reproductor. */

import { initCapas } from "./ui/capas.js";
import { closePlayer, initPlayer } from "./ui/player.js";

initPlayer(document.getElementById("ver"));
initCapas({ onChange: closePlayer });
