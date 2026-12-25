/** Integridad de site/: lo que la web enlaza existe y el HTML mantiene las buenas prácticas. */

import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "node:test";

const SITE = fileURLToPath(new URL("../site/", import.meta.url));
const BASE = "/arqueologia-sonora-web/";
const read = (path) => readFile(join(SITE, path), "utf8");
const exists = (path) => stat(path).then(() => true, () => false);

async function filesIn(ext) {
  const entries = await readdir(SITE, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile() && e.name.endsWith(ext)).map((e) => join(e.parentPath, e.name));
}

/** Rutas locales a las que apunta un archivo (enlaces externos y anclas fuera). */
function localRefs(text, fromFile) {
  return [
    ...text.matchAll(/(?:href|src)="([^"]+)"/g),
    ...text.matchAll(/url\("([^"#]+)"\)/g),
    ...text.matchAll(/from\s+"(\.[^"]+)"/g),
  ]
    .map((match) => match[1])
    .filter((ref) => !/^(?:[a-z]+:|#)/i.test(ref))
    .map((ref) => (ref.startsWith(BASE) ? join(SITE, ref.slice(BASE.length)) : join(dirname(fromFile), ref)));
}

describe("recursos locales", () => {
  test("todo lo que enlazan el HTML, el CSS y el JS existe", async () => {
    const files = (await Promise.all([".html", ".css", ".js"].map(filesIn))).flat();
    const missing = [];
    for (const file of files) {
      for (const target of localRefs(await readFile(file, "utf8"), file)) {
        if (!(await exists(target))) missing.push(`${relative(SITE, file)} → ${relative(SITE, target)}`);
      }
    }
    assert.deepEqual(missing, []);
  });

  test("la imagen al compartir existe donde dice og:image", async () => {
    const url = (await read("index.html")).match(/property="og:image" content="https:\/\/[^/]+\/arqueologia-sonora-web\/([^"]+)"/)[1];
    assert.ok(await exists(join(SITE, url)), url);
  });

  test("todas las hojas de estilo están enlazadas desde index.html", async () => {
    const html = await read("index.html");
    const unused = (await filesIn(".css")).map((file) => relative(SITE, file)).filter((path) => !html.includes(`href="${path}"`));
    assert.deepEqual(unused, []);
  });
});

describe("HTML de index.html", () => {
  const all = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[1]);

  test("los id no se repiten y los enlaces internos llevan a alguno", async () => {
    const html = await read("index.html");
    const ids = all(html, /\sid="([^"]+)"/g);
    assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);

    const targets = [...all(html, /href="#([^"]+)"/g), ...all(html, /aria-labelledby="([^"]+)"/g), ...all(html, /url\(#([^)]+)\)/g)];
    assert.deepEqual(targets.filter((id) => !ids.includes(id)), []);
  });

  test("sin estilos ni scripts en línea: la política de seguridad los bloquea", async () => {
    const html = await read("index.html");
    assert.doesNotMatch(html, /\sstyle="|<style|<script(?![^>]*\ssrc=)|\son\w+="/);
  });

  test("los reproductores están permitidos en la política de seguridad", async () => {
    const html = await read("index.html");
    const allowed = html.match(/frame-src ([^;"]+)/)[1].split(" ");
    const origins = all(html, /data-reproductor="([^"]+)"/g).map((url) => new URL(url).origin);
    assert.deepEqual(origins.filter((origin) => !allowed.includes(origin)), []);
  });

  test("las imágenes tienen texto alternativo y medidas", async () => {
    const images = (await read("index.html")).match(/<img\b[^>]*>/g);
    assert.deepEqual(images.filter((img) => !/\salt="/.test(img) || !/\swidth="\d+" height="\d+"/.test(img)), []);
  });

  test("idioma, título, descripción y un solo h1", async () => {
    const html = await read("index.html");
    assert.match(html, /<html lang="es"/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.equal(html.match(/<h1\b/g).length, 1);
  });
});
