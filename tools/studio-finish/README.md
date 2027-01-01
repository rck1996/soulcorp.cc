# Studio finish · v2
Material and lighting polish on the original two Blender scenes, with no
geometry, rig, camera, dimensions, equipment or layout changes. Existing
v1 website resources remain at their original URLs. v2 references are
versioned beneath assets/studio/finish-v2 for rollback/cache safety.

- Cycles ray-traced contact and cast shadows plus restrained short-range AO.
- Metric-space anisotropic wood grain, plaster pores and cloth UV-driven bump.
- Micro-roughness on enamel, powdercoat, lacquer and microphones; slight
  dielectric clearcoat (physical Fresnel) only on glossy guitar finishes.
- Small practical emissive highlights and restrained fog-glow compositor.
  No audio, ambient effects, external textures or live WebGL are added.
- AgX warm existing grade, slightly broader light sources, subtly transmitted
  light through geometry-deforming linen.
- No fabricated environment/furniture changes, no rug and no volumetric
  haze: the compact room and instruments remain readable.
- All affected backgrounds, curtain imagery, shadow receiver maps and
  KeyLab interaction images are regenerated from both polished .blend files.
  Original detached Soul walking atlas and exact projection anchors are reused.
  Cropped layers skip compositor glare because the whole-scene halo resides
  in the static backdrop and should not affect alpha.
- Web delivery: compressed WebP-in-SVG as before, only visible mode loads,
  no additional animation frames or runtime effects.

## Reproduce from saved baseline day/night Blender files
Run tools in a disposable workspace (or use an output copy). The script
requires Blender 4.3+ with Cycles, Pillow, numpy and scipy. Original
Blender baselines and the finished Blender files are saved separately in
the Studio 3D Library, not stored in this public repository. The
compiler available here lacks OpenImageDenoise, so stills use 64 samples
and mild offline edge-aware image smoothing for web.

    blender -b /path/to/SoulCity-Studio-Atardecer.blend -P polish_studio.py -- day /absolute/path/finish
    blender -b /path/to/SoulCity-Studio-Atardecer-Noche.blend -P polish_studio.py -- night /absolute/path/finish
    bash batch_finish.sh /absolute/path/finish
    python pack_finish.py /absolute/path/to/site /absolute/path/finish
    python test_finish_assets.py /absolute/path/to/site
    cd /absolute/path/to/site
    node tools/test-studio-life.cjs

Both pre/post geometry fingerprints must match when running geometry_fingerprint.py
with the same lighting baseline and the new .blend. 12 shadow phases
interpolate coherently with the six-second curtain cycle (72 poses, 12fps);
the 70-pose KeyLab animation retains entry/play/exit timing.

The v2 KeyLab matte uses the exact compressed production backdrop to
separate signed, low-frequency receiver-shadow changes from connected
opaque geometry changes. This softens stochastic render speckles without
letting backdrop details show through Soul, his chair, or the keys.
