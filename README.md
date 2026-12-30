# Soulcorp · Editorial Gamedev V16

Código fuente completo de la versión del sitio publicada el 29-12-2026 (hora de Chile).
Sitio estático HTML, CSS y JavaScript: sin dependencias npm, backend ni compilación.

## Ejecutar localmente

1. Descomprime el ZIP y abre una terminal en la carpeta Soulcorp.
2. Ejecuta `python -m http.server 8080` (en Windows también sirve `py -m http.server 8080`).
3. Abre http://localhost:8080/ en el navegador.

No abras index.html directamente como archivo: los enlaces y recursos son relativos a la raíz del sitio.

## Estructura
- index.html: página principal y catálogo.
- styles.css: identidad y estilos base, animaciones y componentes.
- editorial.css: variante minimalista editorial de la versión 16.
- living-hero.js: animación y expresiones del Living Dot.
- living-transition.js: transición entre páginas desde y hacia el punto naranja.
- living-guide.js: guía interactiva al recorrer el índice.
- soul-encounter.js: saludo e interacción entre Soul y Living Dot.
- soul-roamer.js: Soul libre en su página; presenta tarjetas, reproduce demos y se desplaza por abajo.
- soul/, soulcity/, syntaxis/, ito/, blank/, draft/: páginas individuales.
- soulcity/one-soul/: página del juego ØNE SØUL.
- soul/*.webp y *.mp4: sprites originales renderizados desde el personaje Atlas y videos de las demos.

## Desplegar
Sube el contenido de esta carpeta al directorio raíz de un hosting estático (por ejemplo, Cloudflare Pages). No se necesita comando de compilación.
La transición entre proyectos y los menús funcionan con JavaScript del navegador. Las acciones de PC de la página Soul son simulaciones.

Este ZIP refleja las seis páginas de producto de V16 tal como se publicaron; no aplica todavía el cambio de portafolio a cuatro proyectos.
Los recursos de Soul proceden de tus propios archivos y repositorio. No se incluye el proyecto Blender original ni el historial/credenciales de hosting.
