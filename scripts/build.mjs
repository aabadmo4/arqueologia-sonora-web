/**
 * Genera las capas de la web desde archivos Markdown.
 *
 *   npm run build     actualiza site/index.html y site/assets/css/capas.css
 *
 * Todo site/ se publica tal cual; capas/ y scripts/ no salen del repositorio.
 * Cada capa es capas/NNN-artista-cancion.md (ver capas/_plantilla.md). Las series están en capas/_series.yml.
 */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { readCapas, readSeries } from "./lib/capas.mjs";
import { renderPage, renderSkins } from "./lib/render.mjs";

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const INDEX = path("site/index.html");
const SKINS = path("site/assets/css/capas.css");

try {
  const capas = await readCapas(path("capas"));
  const series = await readSeries(path("capas"), capas);
  await writeFile(INDEX, renderPage(await readFile(INDEX, "utf8"), capas, series));
  await writeFile(SKINS, renderSkins(capas));
  console.log(`Capas: ${capas.length} → site/index.html y site/assets/css/capas.css`);
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exitCode = 1;
}
