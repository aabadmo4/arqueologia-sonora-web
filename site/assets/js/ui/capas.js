/** Enseña la capa que indica la dirección (#capa-003). Sin JavaScript se ven todas, una debajo de otra. */

const ACTIVE = "es-activa";

export function initCapas({ onChange }) {
  const covers = document.querySelectorAll("#portadas a");

  const show = (capa) => {
    const previous = document.querySelector(`.capa.${ACTIVE}`);
    if (previous !== capa) {
      onChange();
      previous?.classList.remove(ACTIVE);
      capa.classList.add(ACTIVE);
    }
    for (const cover of covers) {
      if (cover.hash === `#${capa.id}`) cover.setAttribute("aria-current", "true");
      else cover.removeAttribute("aria-current");
    }
  };

  const showFromUrl = () => {
    const capa = document.getElementById(location.hash.slice(1));
    if (!capa?.matches(".capa")) return;
    show(capa);
    // El navegador no puede desplazarse a una capa que aún estaba oculta.
    capa.scrollIntoView();
    capa.querySelector("h2").focus({ preventScroll: true });
  };

  addEventListener("hashchange", showFromUrl);
  showFromUrl();
}
