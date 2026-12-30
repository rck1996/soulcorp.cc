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

### Ito web

- Ficha pública: https://soulcorp.cc/ito/.
- Vista previa web: https://ito.soulcorp.cc/app/. Demo y espacio local separados; los cambios locales se conservan en ese navegador, no son un backup cifrado nativo ni una sincronización en la nube.
- Portal de cuenta independiente: https://ito.soulcorp.cc/.
- Android y Windows se anuncian como **Próximamente**; no se ofrecen descargas ni se promete sincronización bidireccional con la web.
- Las ilustraciones editoriales de Ito no son capturas de la interfaz. Las capturas nativas en `assets/evidence/ito/` se conservan como registro histórico de QA, no como prueba de una versión disponible actualmente.

## Publicación

Cloudflare Pages está conectado a `rck1996/soulcorp.cc`. Cada push a `main` publica el sitio automáticamente. Es un sitio estático, sin paso de compilación.

## Regenerar las animaciones de perfil de Soul

Se usa el mismo modelo `Godot/assets/Atlas_Rostro_Poses.glb` de Habbot (commit `15966aec`) y el mismo esquema de iluminación, cámara ortográfica, materiales y recorte de los sprites originales de la portada. El modelo no se duplica en este repositorio.

```sh
blender -b -P tools/render-soul-profiles.py -- /ruta/Atlas_Rostro_Poses.glb /tmp/soul-profiles
python tools/pack-soul-profiles.py /tmp/soul-profiles soul
```

Los perfiles WebP tienen 271×271 px, fondo transparente, 24 fotogramas por ciclo de caminata, giros interpolados y poses de sentado/de pie. Se conserva el acabado frontal de la portada.
