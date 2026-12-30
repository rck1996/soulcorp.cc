# Soulcorp · Cuatro proyectos

Portafolio de Soulcorp, estudio independiente de juegos y software. El catálogo público reúne cuatro proyectos: **ito.**, **city.**, **soul.** y **blank.**

## Ejecutar en local

Desde la raíz del repositorio inicia un servidor estático, por ejemplo: `python -m http.server 8080`. Abre http://localhost:8080/.

## Estructura

- `index.html`: página principal y catálogo de cuatro proyectos.
- `ito/`, `city/`, `soul/`, `blank/`: fichas de producto.
- `assets/evidence/`: capturas reales copiadas desde los repositorios fuente. La procedencia y las notas de QA están en `assets/evidence/README.md`.
- `styles.css`, `editorial.css`: identidad visual y layout.
- `living-hero.js`, `living-transition.js`, `living-guide.js`, `soul-encounter.js`: interacciones de la portada.
- `soul/`: imágenes y demos originales del prototipo de Soul.
- `_redirects`: redirecciones para las rutas antiguas de Soulcity, Draft y Syntaxis.

Las fichas usan la documentación de producto de sus repositorios. Las capturas indican cuando muestran cuentas de prueba o datos sintéticos.

## Publicación

Cloudflare Pages está conectado a `rck1996/soulcorp.cc`. Cada push a `main` publica el sitio automáticamente. Es un sitio estático, sin paso de compilación.
