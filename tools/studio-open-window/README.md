# Vertically open sash · finish-v3

The published polished v2 room is the input. The window's fixed outer ash casing, sill and wall opening stay unchanged. The new double-hung arrangement places two short sashes in separate tracks, with a 359 mm clear opening beneath the raised sash and a small lift pull. Thin single-surface clear glazing avoids four stacked refractive interfaces; sky painting remains visible behind the architectural opening, without casting a shadow into the aperture. The curtain path, camera, floor, furniture and gear remain untouched.

Generate day and night corrected .blend sources with Blender 4.3:
```sh
blender -b SoulCity-Studio-Polished-day.blend -P open_sash.py -- day finish
blender -b finish/SoulCity-Studio-Polished-day.blend -P correct_glazing2.py -- day
```
Repeat with night. First stage takes an initial diagnostic proof. Second stage creates the corrected mesh glazing and window crop. Render corrected scene with 64 samples and same camera to `finish/proof-day.png` and `finish/proof-night.png`.

Copy the layer renderers, packers and matte utilities from `tools/studio-finish/` into a staging folder with the v3 `pack_finish.py` and `test_finish_assets.py`; run the same complete render sequence (backdrop, 72 curtain poses, shadow baseline + 12 registered shadow poses, 70 KeyLab poses) for both corrected .blend sources. Pack with `python pack_finish.py /path/to/site /path/to/finish`; run `python test_finish_assets.py /path/to/site` and Node `tools/test-studio-life.cjs`. All new assets live under finish-v3, with v2 preserved for rollback.
