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
- Vista previa web 30 · V3: https://ito.soulcorp.cc/app/?v=30. Demo y espacio local separados; los cambios locales se conservan en ese navegador, no están cifrados ni se sincronizan automáticamente. No usar el espacio local con datos sensibles.
- Interfaz V3 responsive en todas las secciones: Kanban de una columna en celular y tres en tablet/PC, Lista, Planificador y Calendario; tres densidades, gestos, multiselección, deshacer protegido y navegación móvil configurable. El planificador sigue siendo predeterminado; fecha y proyecto opcionales. No cambia la sincronización ni el acceso a la nube.
- V30: entrada agrupada de 520 ms (opacidad .16→1, subida segura de 26 px), continuidad de tarea coincidente de 440 ms, destino parcialmente visible admitido con guardas; no fuerza scroll, filtro ni columna. En Chrome móvil 390×844 con 13 tareas sintéticas, destino fuera de pantalla preservó scroll 0 sin animación compartida y la entrada terminó en ~533 ms; destino parcialmente visible conservó la transición de su fila real. 50 pruebas Node, 10 scripts UI y 11 hashes de assets desplegados verificados. La validación hospedada de Actions sigue pendiente por fallo previo a pasos; no se afirma CI verde completa.
- V29: entrada de página agrupada con desvanecimiento y desplazamiento de 14 px durante 440 ms; navegación estable y continuidad de la misma tarea visible de Hoy a Planificador a Tablero, sin conservar DOM previo ni capturas. Mantiene tiempos V28 de paneles/menús, movimiento reducido y compuerta inmediata. Verificado en Chrome escritorio (12 secciones) y móvil responsive de 390 px (continuidad de tarea), 50 pruebas Node, 10 scripts UI existentes y 11 hashes de assets desplegados. [CI 53041686452](https://github.com/rck1996/Ito/actions/runs/53041686452) de PR #49 no inició pasos de jobs; verificación hospedada pendiente, no se afirma CI verde completa.
- V28: transiciones más suaves y pausadas (380 ms contenido, 400 ms paneles, 300 ms menús y respuesta de registros, 460 ms Living Dot). Respeta movimiento reducido y compuerta de sesión inmediata. [CI 53038432700](https://github.com/rck1996/Ito/actions/runs/53038432700), cuatro jobs aprobados, 11 assets verificados en producción (PR #48, integración `e014157b`).
- V27: movimiento contextual breve para navegación y Living Dot, vistas de tareas y estado de registros, períodos de agenda, detalles, formularios/diálogos/selectores y revisión Script; respeta movimiento reducido y mantiene inmediata la compuerta de privacidad. Sin cambios de cuenta o backend. [CI 53023282615](https://github.com/rck1996/Ito/actions/runs/53023282615), cuatro jobs aprobados; 11 assets exactos verificados en producción (PR #47).
- V26: compuerta de privacidad al volver a la pestaña mientras se verifica la sesión; recuperación de cierre de sesión, bloqueo de acciones con cuenta obsoleta y corrección de caché. Ito Script v3 local añade reapertura de registros de hábitos, vincular/desvincular notas y referencias wiki. Connect backend V25 no cambia; el visor nativo sigue en solo lectura. La aceptación autenticada V26 en dispositivos reales sigue pendiente. CI combinada [52999936150](https://github.com/rck1996/Ito/actions/runs/52999936150) aprobada (PR #37, revisión `98f3ae73`); 11 assets de producción fueron comprobados byte a byte, junto con las barreras de acceso anónimo y origen cruzado.
- Cuenta integrada mediante Supabase Auth, con sesión persistente de hasta 30 días mediante cookie cifrada de acceso restringido; la frase y los journals descifrados permanecen en memoria, con enlace al portal independiente https://ito.soulcorp.cc/ para registro, confirmación y recuperación.
- Visor experimental de journal nativo cifrado de solo lectura. El descifrado se hace en navegador con la frase de recuperación; no publica cambios en el bucket de producción. Validado con fixtures sintéticos; aún no validado de extremo a extremo con una cuenta real.
- **Ito Connect · beta privada restringida, no abierta al público.** Desde el espacio local, el usuario puede revisar y aprobar explícitamente una proyección de tareas (título, estado, vencimiento, prioridad y proyecto). Caduca en 24 horas y puede retirarse; no se refresca automáticamente ni incluye notas, finanzas, hábitos o journals. Los clientes MCP autorizados acceden únicamente dentro de sus permisos y pueden enviar propuestas de Ito Script; la aplicación exige revisión y confirmación local. Además, el acceso CLI opcional exige elegir permisos explícitos para leer la proyección de tareas, enviar borradores de Ito Script o ambos. El código de vinculación dura como máximo 10 minutos; el dueño elige la duración del acceso entre 10 minutos y 7 días, sin renovación automática; los borradores requieren revisión y confirmación local y no pueden aplicar cambios directamente desde la terminal. Sin escritura en journals cifrados ni sincronización nativa bidireccional. V25 amplía la beta privada con permisos separados para tareas, proyectos/hitos, agenda y hábitos: lectura de proyecciones y cambios no destructivos compatibles en cola, aplicados solo al reabrir Ito con la revisión local vigente. Notas, enfoque y finanzas ofrecen únicamente resúmenes de lectura con consentimiento privado adicional; ningún permiso V24 se amplía automáticamente. Selector móvil y cambio explícito de permiso verificados en CI.
- Android y Windows se anuncian como **Próximamente**; rediseño nativo V3 integrado únicamente en `feat/ito-web`, sin lanzamiento ni descargas. Android Compose: [PR #41](https://github.com/rck1996/Ito/pull/41), APK QA y pruebas unitarias compilados; instrumentación nativa en emuladores de teléfono 393 dp y tablet 1067 dp aprobada en claro/oscuro, incluido movimiento de tarea persistido en Room ([CI 53014722802](https://github.com/rck1996/Ito/actions/runs/53014722802)); faltan dispositivo físico, accesibilidad y flujos más amplios. Windows Rust/egui: [PR #42](https://github.com/rck1996/Ito/pull/42), 126 pruebas aprobadas, ejecutable e instalador QA sin firma construidos; aceptación GUI pendiente: el entorno alojado falló al abrir superficie nativa y adaptador por software WGPU. Son candidatos nativos, no una versión distribuida ni prueba de sincronización bidireccional con la web.
- Galería Android V3 polish: tres JPEG exactos de capturas reales Compose instrumentadas, con banner QA y datos ficticios; fuente `87c790b5`, evidencia `d5ee9efb`, [CI 53019612781](https://github.com/rck1996/Ito/actions/runs/53019612781). Hoy compacto, pestañas de tareas visibles y panel de detalle en tablet horizontal; emuladores 393/1067/1280 dp, claro/oscuro. La galería V3 inicial queda histórica. No se publican builds ni se certifican dispositivos físicos. Las imágenes Windows anteriores no corresponden a V3.
- La sección QA de privacidad conserva evidencia histórica V26 que sigue aplicando a V30: muestra dos capturas reales Chromium móvil 390 × 844 de la versión exacta: verificación de sesión y editor sin guardar recuperado para la misma cuenta, con fixture sintético de dos cuentas. No datos reales ni certificación de dispositivo físico. PNG originales y procedencia en `assets/evidence/README.md`.
- La ficha y el catálogo usan `assets/evidence/ito/web-v19-pc-hoy.png`. La galería de la ficha incluye capturas de celular, tablet vertical/horizontal y PC históricas de preview 19 / V3 (31 de diciembre de 2026), no de V30, Chromium y datos ficticios. Las capturas de preview 10 se conservan como histórico. Las antiguas capturas nativas se conservan como registro histórico de QA, no como prueba de una versión disponible actualmente.

### Studio · diorama en Blender

- La portada presenta una recreación artística del espacio creativo real, con el equipamiento modelado y decoración propuesta. Las dos iluminaciones (Golden hour y After hours) son renders de la variante cálida aprobada, con ventana, cortinas de lino y lámpara de papel. No son fotografías ni una medición de la habitación.
- `studio-room.css`, `studio-room.js` y `studio-life.js` controlan el módulo. Los fondos sin personaje y las capas de cortinas y sprites proceden del Blender original. Soul recorre puntos proyectados de la sala, se sienta, saluda y se acerca a la pedalera; la pantalla y el vapor son detalles visuales silenciosos. Iluminación Auto según Santiago o manual, pausa de movimiento, respeto de movimiento reducido y suspensión fuera de pantalla. Los SVG contienen imágenes WebP comprimidas cargadas bajo demanda; se conserva la vista estática si falla la carga. No se incluyen servicios externos, audio ni datos privados de compra.
- Cortinas: 72 poses renderizadas del lino original por iluminación, a 12 fps. Las fibras se curvan desde su anclaje fijo, con pulsos de aire desfasados y recuperación por gravedad; es una aproximación geométrica, no una simulación de fluidos. `tools/render-curtain-motion.py` y `tools/pack-curtain-motion.py` conservan el generador. Requiere los `.blend` originales; ejecutar Blender con `-- day 0 72` (o `-- night 0 72`) sobre su correspondiente archivo, y pasar al empaquetador la carpeta `curtain-motion` y el destino. La captura estática se mantiene como alternativa accesible.
- Soul tiene una sesión breve de KeyLab: camina hacia la silla, salta a ella, se acerca al instrumento con la silla, toca las teclas con alcance de brazos limitado y regresa al suelo. 70 poses distintas por modo, con recorte y máscara de cambios de imagen, incluyendo oclusión y sombras reales de la geometría renderizada. Las sombras del lino se obtienen de 12 fases por modo, sincronizadas con la tela y mezcladas durante su ciclo de seis segundos. Las animaciones son silenciosas y conservan la pausa y la preferencia de movimiento reducido. Fuentes en `tools/render_keylab_motion.py`, `tools/pack_keylab_motion.py` y `tools/curtain-shadows-README.md`; el render usa `-- day 0 70` o `-- night 0 70` sobre el Blender correspondiente. Empaquetar con `python tools/pack_keylab_motion.py tools/keylab-motion assets/studio`.

## Publicación

Cloudflare Pages está conectado a `rck1996/soulcorp.cc`. Cada push a `main` publica el sitio automáticamente. Es un sitio estático, sin paso de compilación.

## Regenerar las animaciones de perfil de Soul

Se usa el mismo modelo `Godot/assets/Atlas_Rostro_Poses.glb` de Habbot (commit `15966aec`) y el mismo esquema de iluminación, cámara ortográfica, materiales y recorte de los sprites originales de la portada. El modelo no se duplica en este repositorio.

```sh
blender -b -P tools/render-soul-profiles.py -- /ruta/Atlas_Rostro_Poses.glb /tmp/soul-profiles
python tools/pack-soul-profiles.py /tmp/soul-profiles soul
```

Los perfiles WebP tienen 271×271 px, fondo transparente, 24 fotogramas por ciclo de caminata, giros interpolados y poses de sentado/de pie. Se conserva el acabado frontal de la portada.

Ito support center: beta privada restringida, con historial de tickets y roles de equipo protegidos con MFA; todavía no está abierto públicamente. Los journals nativos y frases de recuperación quedan fuera de su alcance.
