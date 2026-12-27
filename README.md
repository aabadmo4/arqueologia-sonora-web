# Arqueología Sonora · web

Excavamos canciones. Microdocumentales de música de un minuto.

🌐 https://arqueologiasonora.techecs.eu/

Sitio estático: HTML, CSS y módulos ES, sin dependencias en el navegador.
El único paso de build genera las capas desde archivos Markdown.

## Publicar una capa

1. Copia `capas/_plantilla.md` como `capas/NNN-artista-cancion.md` y rellena la cabecera y la historia.
   El vídeo es el enlace de TikTok o de YouTube, tal cual se copia. Si están los dos, la web usa el de YouTube.
2. Guarda la portada (720 × 1280) en `site/assets/img/capas/NNN.jpg`.
3. Si es de una serie, pon su nombre en `serie:`. Las series y su descripción están en `capas/_series.yml`.
4. Ejecuta `npm run build` y `npm test`, y haz commit. Al llegar a `main`, la web se publica sola.

La capa con el número más alto es la que se ve al entrar. No edites a mano lo que hay entre
`<!-- capas:start -->` y `<!-- capas:end -->` (ni entre las marcas `portadas` y `series`), ni `capas.css`: se sobrescriben.

## Estructura

La raíz guarda el contenido y las herramientas. Lo que se publica está entero en `site/`.

```
capas/                        un .md por capa (_plantilla.md como modelo) y las series (_series.yml)
scripts/build.mjs             genera las capas en site/index.html y site/assets/css/capas.css
scripts/lib/capas.mjs         leer y validar las capas y las series, sin efectos
scripts/lib/render.mjs        generar su HTML y su CSS, sin efectos
tests/                        tests automáticos (node:test)
.github/workflows/deploy.yml  tests + build + publicación de site/ en cada push a main
.github/workflows/tests.yml   tests en cada pull request
site/                         ← la web publicada
  index.html · 404.html · sitemap.xml
  assets/
    css/                      se cargan en este orden desde index.html
      tokens.css              paleta, tipografías y medidas
      fonts.css               @font-face
      base.css                elementos, estructura general y accesibilidad
      components.css          piezas que se usan en varias secciones
      sections/               una hoja por sección
      capas.css               colores de cada capa (generado)
    js/
      main.js                 punto de entrada
      ui/capas.js             enseña la capa que indica la dirección (#capa-003)
      ui/player.js            abre el vídeo dentro de la página al pulsarlo
    fonts/ · img/
```

## Probar en local

```bash
npm install         # solo la primera vez
npm start           # genera las capas y sirve site/ en http://localhost:8000
npm test
```

Los tests comprueban que cada capa está completa, que sus colores se leen, que la web está al día con
`capas/`, que existe todo lo que enlaza y que el HTML cumple las buenas prácticas.

## Despliegue

GitHub Actions publica `site/` en cada push a `main`. Si falla un test, no se publica nada.

Requisitos, una sola vez:

- *Settings → Pages → Build and deployment → Source* = **GitHub Actions**.
- *Settings → Pages → Custom domain* = `arqueologiasonora.techecs.eu`, con un registro CNAME en el DNS
  que apunte a `aabadmo4.github.io`.

## Vídeos y privacidad

Los vídeos no se guardan aquí: se ven con el reproductor de TikTok o de YouTube, que solo se carga al pulsar.

## Derechos

© 2026 Arqueología Sonora. Un proyecto de TechECS_EU.
La música y las imágenes de archivo de los vídeos pertenecen a sus titulares.
Las tipografías (Anton, Instrument Serif y Space Mono) tienen licencia OFL: `site/assets/fonts/OFL.txt`.
