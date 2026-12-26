/**
 * Lógica de las capas y sus series: leer y validar capas/. No escribe nada.
 * scripts/build.mjs la usa para generar la web y tests/ para probarla.
 */

import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { JSON_SCHEMA, load } from "js-yaml";

const FILE_NAME = /^(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const LINK = /https?:|www\.|\b[\w-]+\.(?:com|org|net|es|tv)\b/i;
const SKIN_FIELDS = ["fondo", "texto", "acento", "secundario"];

/** De cada enlace de vídeo solo se guarda el código: con él se forma la dirección del reproductor. */
const TIKTOK_VIDEO = /^https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/(\d+)/;
const YOUTUBE_VIDEO = /^https:\/\/(?:www\.youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/;

function required(data, fields, file, where = "en la cabecera") {
  for (const field of fields) {
    if (data?.[field] == null || data[field] === "") throw new Error(`${file}: falta «${field}» ${where}`);
  }
}

/** Enlace https o `undefined` si está vacío. */
function toUrl(value, file, field) {
  if (value == null || value === "") return undefined;
  if (!/^https:\/\/\S+$/.test(String(value))) throw new Error(`${file}: «${field}» tiene que empezar por https://`);
  return String(value);
}

function toVideo(value, pattern, file, field) {
  const url = toUrl(value, file, field);
  if (!url) return undefined;
  const id = url.match(pattern)?.[1];
  if (!id) throw new Error(`${file}: «${field}» no parece el enlace de un vídeo`);
  return { id, url };
}

function toSkin(skin, file) {
  required(skin, SKIN_FIELDS, file, "en «piel»");
  for (const field of SKIN_FIELDS) {
    if (!HEX_COLOR.test(skin[field])) throw new Error(`${file}: «piel.${field}» tiene que ser un color como "#15120F"`);
  }
  return Object.fromEntries(SKIN_FIELDS.map((field) => [field, skin[field]]));
}

function toSources(sources, file) {
  if (!Array.isArray(sources) || !sources.length) throw new Error(`${file}: «fuentes» tiene que ser una lista`);
  return sources.map((source, index) => {
    if (typeof source !== "string" || !source.trim()) throw new Error(`${file}: la fuente n.º ${index + 1} tiene que ser un texto`);
    // La web y su repositorio son públicos: los enlaces de las fuentes van en la documentación interna.
    if (LINK.test(source)) throw new Error(`${file}: la fuente n.º ${index + 1} no puede llevar un enlace`);
    return source.trim();
  });
}

export function parseCapa(file, source) {
  const id = file.match(FILE_NAME)?.[1];
  if (!id) throw new Error(`${file}: el nombre tiene que ser NNN-artista-cancion.md, en minúsculas y con guiones`);

  const [, header, body] = source.match(FRONT_MATTER) ?? [];
  if (header == null) throw new Error(`${file}: falta la cabecera entre «---»`);
  const data = load(header, { schema: JSON_SCHEMA });
  required(data, ["artista", "cancion", "anio", "genero", "hallazgo"], file);

  const story = body.split(/\n\s*\n/).map((paragraph) => paragraph.trim().replace(/\s*\n\s*/g, " ")).filter(Boolean);
  if (!story.length) throw new Error(`${file}: falta la historia (el texto debajo de la cabecera)`);

  const tiktok = toVideo(data.tiktok, TIKTOK_VIDEO, file, "tiktok");
  const youtube = toVideo(data.youtube, YOUTUBE_VIDEO, file, "youtube");
  if (!tiktok && !youtube) throw new Error(`${file}: falta el vídeo («tiktok» o «youtube»)`);

  return {
    id,
    artist: String(data.artista),
    song: String(data.cancion),
    year: String(data.anio),
    genre: String(data.genero),
    find: String(data.hallazgo),
    series: data.serie ? String(data.serie) : undefined,
    skin: toSkin(data.piel, file),
    tiktok,
    youtube,
    instagram: toUrl(data.instagram, file, "instagram"),
    sources: toSources(data.fuentes, file),
    story,
  };
}

/** «El sample original» → «el-sample-original», para usarlo como ancla. */
const toSlug = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function parseSeries(file, source) {
  const data = load(source, { schema: JSON_SCHEMA });
  if (!Array.isArray(data) || !data.length) throw new Error(`${file}: tiene que ser una lista de series`);
  return data.map((item, index) => {
    required(item, ["nombre", "idea"], file, `en la serie n.º ${index + 1}`);
    const name = String(item.nombre);
    return { id: `serie-${toSlug(name)}`, name, idea: String(item.idea) };
  });
}

/** Las series de capas/_series.yml, con sus capas publicadas. Una serie puede no tener ninguna todavía. */
export async function readSeries(dir, capas) {
  const file = "_series.yml";
  const series = parseSeries(file, await readFile(join(dir, file), "utf8"));
  const lost = capas.find((capa) => capa.series && !series.some(({ name }) => name === capa.series));
  if (lost) throw new Error(`Capa ${lost.id}: la serie «${lost.series}» no está en ${file}`);
  return series.map((item) => ({ ...item, capas: capas.filter((capa) => capa.series === item.name) }));
}

/** Todas las capas, de la primera a la última. Los archivos que empiezan por «_» no se publican. */
export async function readCapas(dir) {
  const files = (await readdir(dir)).filter((file) => file.endsWith(".md") && !file.startsWith("_")).sort();
  const capas = await Promise.all(files.map(async (file) => parseCapa(file, await readFile(join(dir, file), "utf8"))));
  if (!capas.length) throw new Error(`${dir}: no hay ninguna capa`);

  const repeated = capas.find((capa, index) => capas[index + 1]?.id === capa.id);
  if (repeated) throw new Error(`Hay dos capas con el número ${repeated.id}`);
  return capas;
}
