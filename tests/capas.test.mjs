/** Lectura y validación de capas/*.md, HTML generado y contenido real. */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, test } from "node:test";
import { parseCapa, parseSeries, readCapas, readSeries } from "../scripts/lib/capas.mjs";
import { embedUrl, injectBetween, renderCapas, renderCovers, renderPage, renderSeries, renderSkins } from "../scripts/lib/render.mjs";

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const read = (relative) => readFile(path(relative), "utf8");

const FILE = "001-tricky-sex-drive.md";
const SOURCE = `---
artista: Tricky
cancion: Sex Drive
anio: 1996
genero: Trip-hop
hallazgo: 11/11/1996 · Island
piel: { fondo: "#120E14", texto: "#E9E1DA", acento: "#C23A60", secundario: "#4E6E78" }
tiktok: https://www.tiktok.com/@arqueologia_sonora/video/7717748312673094935
fuentes:
  - MTV News, 1997
  - "Portadas: Deezer"
---

Primer
párrafo.

Segundo <b>párrafo</b>.
`;
const without = (line) => SOURCE.replace(new RegExp(`^${line}.*\\n`, "m"), "");

describe("lectura de una capa", () => {
  test("saca el número del archivo, los datos y los párrafos", () => {
    const capa = parseCapa(FILE, SOURCE);
    assert.equal(capa.id, "001");
    assert.equal(capa.artist, "Tricky");
    assert.equal(capa.tiktok.id, "7717748312673094935");
    assert.deepEqual(capa.story, ["Primer párrafo.", "Segundo <b>párrafo</b>."]);
    assert.deepEqual(capa.sources, ["MTV News, 1997", "Portadas: Deezer"]);
  });

  for (const field of ["artista", "cancion", "anio", "genero", "hallazgo"]) {
    test(`avisa si falta «${field}»`, () => {
      assert.throws(() => parseCapa(FILE, without(`${field}:`)), new RegExp(`falta «${field}»`));
    });
  }

  test("avisa si falta el vídeo o el enlace no es de un vídeo", () => {
    assert.throws(() => parseCapa(FILE, without("tiktok:")), /falta el vídeo/);
    assert.throws(() => parseCapa(FILE, SOURCE.replace(/\/video\/\d+/, "")), /no parece el enlace de un vídeo/);
  });

  test("las fuentes no pueden llevar enlaces", () => {
    for (const source of ["https://ejemplo.org/x", "Ver ejemplo.org/x"]) {
      assert.throws(() => parseCapa(FILE, SOURCE.replace("MTV News, 1997", source)), /no puede llevar un enlace/);
    }
  });

  test("avisa de colores, enlaces y nombres de archivo que no valen", () => {
    assert.throws(() => parseCapa(FILE, SOURCE.replace("#120E14", "negro")), /piel\.fondo/);
    assert.throws(() => parseCapa(FILE, SOURCE.replace("https://www.tiktok.com", "http://www.tiktok.com")), /https/);
    assert.throws(() => parseCapa("1-Tricky.md", SOURCE), /NNN-artista-cancion/);
  });

  test("reconoce los enlaces habituales de YouTube", () => {
    for (const url of ["https://www.youtube.com/shorts/abcDEF12345", "https://youtu.be/abcDEF12345?si=x", "https://www.youtube.com/watch?v=abcDEF12345"]) {
      const capa = parseCapa(FILE, SOURCE.replace(/^tiktok:.*$/m, `youtube: ${url}`));
      assert.equal(capa.youtube.id, "abcDEF12345");
    }
  });
});

describe("series", () => {
  const series = parseSeries("_series.yml", "- nombre: Después de 40 años\n  idea: Discos <b>tardíos</b>.\n");
  const capa = parseCapa(FILE, SOURCE.replace("tiktok:", "serie: Después de 40 años\ntiktok:"));

  test("saca el ancla del nombre y avisa si falta la idea", () => {
    assert.equal(series[0].id, "serie-despues-de-40-anos");
    assert.throws(() => parseSeries("_series.yml", "- nombre: Sin idea"), /falta «idea»/);
  });

  test("la capa enlaza a su serie, y la serie a sus capas", () => {
    assert.match(renderCapas([capa], series), /Serie: <a href="#serie-despues-de-40-anos">/);
    const html = renderSeries([{ ...series[0], capas: [capa] }]);
    assert.match(html, /href="#capa-001"/);
    assert.match(html, /&lt;b&gt;tardíos/);
  });

  test("una serie sin capas publicadas lo dice", () => {
    assert.match(renderSeries([{ ...series[0], capas: [] }]), /próximamente/);
  });

  test("avisa si la capa es de una serie que no existe", async () => {
    await assert.rejects(readSeries(path("capas"), [capa]), /«Después de 40 años» no está en _series\.yml/);
  });
});

describe("HTML generado", () => {
  const first = parseCapa(FILE, SOURCE);
  const second = parseCapa("002-midland-final-credits.md", SOURCE.replace("Tricky", "Midland & Co"));

  test("escapa el texto", () => {
    const html = renderCapas([first, second]);
    assert.match(html, /Segundo &lt;b&gt;párrafo&lt;\/b&gt;/);
    assert.match(html, /Midland &amp; Co/);
  });

  test("solo la última capa sale activa y es la primera portada", () => {
    assert.deepEqual(renderCapas([first, second]).match(/es-activa" id="capa-\d+"/g), ['es-activa" id="capa-002"']);
    assert.match(renderCovers([first, second]), /^<a href="#capa-002" aria-current="true">/);
  });

  test("si hay YouTube, se usa ese reproductor", () => {
    assert.match(embedUrl(first), /^https:\/\/www\.tiktok\.com\/player\/v1\/7717748312673094935\?/);
    assert.match(embedUrl({ ...first, youtube: { id: "abcDEF12345" } }), /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcDEF12345\?/);
  });

  test("el enlace de YouTube sustituye al de TikTok", () => {
    const youtube = { id: "abcDEF12345", url: "https://www.youtube.com/shorts/abcDEF12345" };
    assert.match(renderCapas([first]), />Ver en TikTok</);
    const html = renderCapas([{ ...first, youtube }]);
    assert.match(html, />Ver en YouTube</);
    assert.doesNotMatch(html, /tiktok/i);
  });

  test("avisa si index.html no tiene las marcas", () => {
    assert.throws(() => injectBetween("<main></main>", "capas", ""), /no encuentro las marcas/);
  });
});

describe("capas reales", () => {
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };

  test("la web está al día con capas/ (si falla: npm run build)", async () => {
    const capas = await readCapas(path("capas"));
    const series = await readSeries(path("capas"), capas);
    const html = await read("site/index.html");
    assert.equal(renderPage(html, capas, series), html);
    assert.equal(renderSkins(capas), await read("site/assets/css/capas.css"));
  });

  test("los colores se leen: 4,5 en el texto y 3 en el acento, que solo va en grande", async () => {
    for (const { id, skin } of await readCapas(path("capas"))) {
      assert.ok(contrast(skin.texto, skin.fondo) >= 4.5, `capa ${id}: texto`);
      assert.ok(contrast(skin.acento, skin.fondo) >= 3, `capa ${id}: acento`);
    }
  });
});
