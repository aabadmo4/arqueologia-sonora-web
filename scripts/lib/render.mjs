/** Genera el HTML y el CSS de las capas y las series y los coloca en index.html. No escribe nada. */

export const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

const externalLink = (url, text) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(text)}</a>`;

const cover = (capa) => `assets/img/capas/${capa.id}.jpg`;

/** Dirección del reproductor que se abre dentro de la página al pulsar la portada. */
export const embedUrl = ({ youtube, tiktok }) =>
  youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube.id}?autoplay=1&playsinline=1&rel=0`
    : `https://www.tiktok.com/player/v1/${tiktok.id}?autoplay=1&rel=0`;

const renderStep = (capa, text) => (capa ? `<a href="#capa-${capa.id}">${text}: ${escapeHtml(capa.artist)}</a>` : "");

function renderCapa(capa, index, capas, series) {
  const isLast = index === capas.length - 1;
  const ownSeries = series.find(({ name }) => name === capa.series);
  const links = [
    // Cuando la capa sale en YouTube, su enlace sustituye al de TikTok.
    capa.youtube ? ["Ver en YouTube", capa.youtube.url] : ["Ver en TikTok", capa.tiktok.url],
    ["Ver en Instagram", capa.instagram],
  ].filter(([, url]) => url);

  return `
<article class="capa${isLast ? " es-activa" : ""}" id="capa-${capa.id}" aria-labelledby="artista-${capa.id}">
  <div class="capa__interior">
    <div class="video">
      <a class="video__abrir" href="${escapeHtml((capa.youtube ?? capa.tiktok).url)}" data-reproductor="${escapeHtml(embedUrl(capa))}" aria-label="Ver ${escapeHtml(`${capa.artist}, «${capa.song}»`)}">
        <img src="${cover(capa)}" alt="" width="720" height="1280"${isLast ? "" : ' loading="lazy"'}>
        <svg viewBox="0 0 84 84" aria-hidden="true"><use href="#icono-ver"/></svg>
      </a>
    </div>
    <div>
      <p class="capa__dato">Capa ${capa.id}${isLast ? ", la última" : ""} · ${escapeHtml(capa.genre)}</p>
      <h2 id="artista-${capa.id}" tabindex="-1">${escapeHtml(capa.artist)}</h2>
      <p class="capa__cancion">${escapeHtml(capa.song)}</p>
      <p class="capa__ficha">Hallazgo · ${escapeHtml(capa.find)}</p>${ownSeries ? `
      <p class="capa__serie">Serie: <a href="#${ownSeries.id}">${escapeHtml(ownSeries.name)}</a></p>` : ""}
      <div class="lectura">
${capa.story.map((paragraph) => `        <p>${escapeHtml(paragraph)}</p>`).join("\n")}
      </div>
      <p class="enlaces">${links.map(([text, url]) => externalLink(url, text)).join("")}</p>
      <details>
        <summary>Fuentes</summary>
        <ul>
${capa.sources.map((source) => `          <li>${escapeHtml(source)}</li>`).join("\n")}
        </ul>
      </details>
      <p class="enlaces capa__pasos">${renderStep(capas[index - 1], "Capa anterior")}${renderStep(capas[index + 1], "Capa siguiente")}</p>
    </div>
  </div>
</article>`.trim();
}

const renderCover = (capa, index) => `
<a href="#capa-${capa.id}"${index === 0 ? ' aria-current="true"' : ""}>
  <img src="${cover(capa)}" alt="" width="720" height="1280" loading="lazy">
  <b>${escapeHtml(capa.artist)}</b>
  <span>${escapeHtml(capa.song)}, ${escapeHtml(capa.year)}</span>
</a>`.trim();

export const renderCapas = (capas, series = []) =>
  capas.map((capa, index) => renderCapa(capa, index, capas, series)).join("\n");

/** Portadas para elegir capa, la más reciente primero. */
export const renderCovers = (capas) => capas.toReversed().map(renderCover).join("\n");

const renderSeriesItem = (capa) => `
    <li><a href="#capa-${capa.id}">
      <img src="${cover(capa)}" alt="" width="720" height="1280" loading="lazy">
      <span><b>${escapeHtml(capa.artist)}</b> ${escapeHtml(capa.song)}, ${escapeHtml(capa.year)}</span>
    </a></li>`;

const renderSeriesCard = ({ id, name, idea, capas }) => `
<article class="serie" id="${id}">
  <h3>${escapeHtml(name)}</h3>
  <p class="serie__idea">${escapeHtml(idea)}</p>
  ${capas.length ? `<ul>${capas.map(renderSeriesItem).join("")}\n  </ul>` : '<p class="serie__vacia">Primera capa, próximamente.</p>'}
</article>`.trim();

export const renderSeries = (series) => series.map(renderSeriesCard).join("\n");

/** Los colores de cada capa, como variables CSS de su ficha. */
export const renderSkins = (capas) =>
  `/* Generado por scripts/build.mjs desde capas/*.md. No editar a mano. */\n\n${capas
    .map(
      ({ id, skin }) => `#capa-${id} {
${Object.entries(skin)
  .map(([name, color]) => `  --${name}: ${color.toLowerCase()};`)
  .join("\n")}
}
`,
    )
    .join("")}`;

const indent = (html, spaces) =>
  html
    .split("\n")
    .map((line) => (line ? " ".repeat(spaces) + line : line))
    .join("\n");

/** Sustituye lo que hay entre `<!-- nombre:start -->` y `<!-- nombre:end -->`, con la sangría de la marca. */
export function injectBetween(html, name, content) {
  const marks = new RegExp(`( *)<!-- ${name}:start -->\\n[\\s\\S]*?<!-- ${name}:end -->`);
  if (!marks.test(html)) throw new Error(`index.html: no encuentro las marcas <!-- ${name}:start --> y <!-- ${name}:end -->`);
  return html.replace(
    marks,
    (_, pad) => `${pad}<!-- ${name}:start -->\n${indent(content, pad.length)}\n${pad}<!-- ${name}:end -->`,
  );
}

export function renderPage(html, capas, series) {
  const parts = { capas: renderCapas(capas, series), portadas: renderCovers(capas), series: renderSeries(series) };
  return Object.entries(parts).reduce((page, [name, content]) => injectBetween(page, name, content), html);
}
