/**
 * Abre el vídeo dentro de la página al pulsar su portada.
 * El reproductor externo no se carga antes: la página abre rápido y sin cookies de terceros.
 * La portada es un enlace normal al vídeo, así que también funciona sin JavaScript.
 */

let open = null;

function openPlayer(link) {
  closePlayer();
  const frame = document.createElement("iframe");
  frame.src = link.dataset.reproductor;
  frame.title = link.getAttribute("aria-label");
  frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  link.replaceWith(frame);
  frame.focus();
  open = { frame, link };
}

/** Vuelve a poner la portada, para que el vídeo no siga sonando al cambiar de capa. */
export function closePlayer() {
  open?.frame.replaceWith(open.link);
  open = null;
}

export function initPlayer(root) {
  root.addEventListener("click", (event) => {
    const link = event.target.closest("[data-reproductor]");
    const wantsNewTab = event.ctrlKey || event.metaKey || event.shiftKey;
    if (!link || wantsNewTab) return;
    event.preventDefault();
    openPlayer(link);
  });
}
