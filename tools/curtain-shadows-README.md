# Linen cast-shadow layers
Generated from the two original Studio Blender scenes. The fixed seed, exact
orthographic camera and original lighting are preserved. The linen is hidden
from primary camera rays but still visible to shadow rays; each 24-sample
receiver render is differenced against its paired curtain-free receiver render.
This produces a darkening-only alpha in display space. Feathered edges,
noise gating and gentle phase smoothing preserve the existing backdrop and
avoid animated rectangle boundaries. No static assets are modified.

Render (one time):

    blender -b SoulCity-Studio-Atardecer.blend -t 4 -P render_curtain_shadows.py -- day -1 0 6 12 18 24 30 36 42 48 54 60 66
    blender -b SoulCity-Studio-Atardecer-Noche.blend -t 4 -P render_curtain_shadows.py -- night -1 0 6 12 18 24 30 36 42 48 54 60 66
    python pack_curtain_shadows.py
    python test_curtain_shadows.py

Runtime: merge packed/curtain-shadows-meta.json into both mode objects as
shadow; image load is optional, and only occurs when the existing visible
room animation loads. Draw immediately after the static backdrop, before
actual curtain pieces and avatar. Use the same elapsed time as the linen.
The 12 phases are sampled every sixth frame from the 72-frame linen cycle.
Mix adjacent opacity samples at 2 fps, wrapping back to phase zero at 6 s;
the actual curtain imagery remains the existing 12 fps. The atlas tiles are
250x341, drawn to fixed 500x682 coordinates with transparent outer edges.
