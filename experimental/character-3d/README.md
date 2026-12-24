# 12人の仲間たち。 — 3D character experiment

A standalone prototype in the Secret Lab, not a change to the existing character page or the Unity app.

- [models.html](models.html): meet each of the twelve original Blender characters; select a piece on the board, drag horizontally and vertically to orbit it (including from above or below), or reset to the front and back. Arrow keys also change the view.
- [puzzle.html](puzzle.html): animate between the real 6 × 10 layouts in the exported solutions file. Browse by index, shuffle, autoplay, or view the board straight on.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open [the character gallery](http://localhost:8000/experimental/character-3d/models.html) or [the solution gallery](http://localhost:8000/experimental/character-3d/puzzle.html). Loading from `file://` does not work because the browser fetches JSON/GLB resources and ES modules.

The Quarto project includes this experiment as a resource and links to it from the Secret Lab index. Run `quarto render` when you are ready to refresh the published `docs/` output; the experiment does not modify generated HTML in this branch.

Requires WebGL and a connection to jsDelivr for Three.js (pinned at 0.170.0). Google Fonts is optional; Japanese system fonts are the fallback.

## Shared data

| Asset | Use |
| --- | --- |
| `data/characters.json` | Character names, colours, dialogue, stories and orientation counts |
| `data/models/F.glb` through `Z.glb` (12 files) | Individual character sculptures with their original materials and props |
| `data/models/puzzle.glb` | Clickable collection of 12 named `piece_<ID>` meshes/groups |
| `data/models/kit.glb` | Reusable `cube_<ID>`, `face_<ID>` and `letter_<ID>` groups |
| `data/models/solutions.json` | Width, height, solution ID, level and cell placements |

No duplicate model files, no hard-coded board solution and no procedural substitute for a missing model. The puzzle gallery maps pieces by ID rather than depending on their JSON array order; faces and letters use the first and last cells, as defined by the export. Animation between layouts is a visual transition, not a solving algorithm.

The gallery preserves the GLB materials. Blender procedural textures are not automatically available in the browser. The neutral stage lighting and tray are web-only presentation.
