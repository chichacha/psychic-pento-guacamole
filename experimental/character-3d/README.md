# 12人の仲間たち。 — 3D character experiment

A standalone prototype in the Secret Lab, not a change to the existing character page or the Unity app.

**[五マスの制作室。 — Gomasu Studio](index.html)** is the family workshop entrance for all four experiences.

- [models.html](models.html): meet each of the twelve original Blender characters; select a piece on the board, drag horizontally and vertically to orbit it (including from above or below), or reset to the front and back. Arrow keys also change the view.
- [puzzle.html](puzzle.html): animate between the real 6 × 10 layouts in the exported solutions file. Browse by index, shuffle, autoplay, or view the board straight on.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open [Gomasu Studio](http://localhost:8000/experimental/character-3d/) to reach the two galleries and both illustration utilities. Loading from `file://` does not work because the browser fetches JSON/GLB resources and ES modules.

The Quarto project includes this experiment as a resource and links to it from the Secret Lab index. Run `quarto render` when you are ready to refresh the published `docs/` output; the experiment does not modify generated HTML in this branch.

Requires WebGL and a connection to jsDelivr for Three.js (pinned at 0.170.0). Google Fonts is optional; Japanese system fonts are the fallback.

## Illustration utilities · 家族の制作ツール

These are standalone creation tools intended for the Gomasu family workflow. They are listed together on the local studio entrance, not added to the main website navigation. Both include illustrated instructions, shortcut reference, colour palettes, and sequential Save step exports.

| Tool | What you can make |
| --- | --- |
| [gomasu_utility_2d.html](gomasu_utility_2d.html) · PentoFigure | Flat arrangements on a configurable grid with rendered 3D pieces, rotation, flips, duplication, optional gravity, board/face/letter toggles, adjustable aspect ratio and PNG export. Save and open editable PentoFigure JSON, and explore the optional examples. |
| [gomasu_utility_3d.html](gomasu_utility_3d.html) · PentoStack | Spatial stacks of pentomino pieces, drop-to-place, turn/tip/roll, orbit and zoom, camera presets, PNG export, and editable PentoStack JSON. |

Both load the existing `data/models/kit.glb` automatically, use their original stand-in pieces if the asset cannot load, and support manually loading an alternative kit. Both remember their last composition in local browser storage; save JSON to share editable layouts with another family member. The PNG captures the chosen presentation; JSON retains the underlying piece data and optional presentation settings (including colour palette and background) while older JSON remains readable. Nothing is uploaded by the illustration tools.

To use the tools with the local HTTP server above:

- [PentoFigure (2D)](http://localhost:8000/experimental/character-3d/gomasu_utility_2d.html)
- [PentoStack (3D)](http://localhost:8000/experimental/character-3d/gomasu_utility_3d.html)

PentoFigure's optional Choose folder feature is available only in browsers supporting the File System Access API; otherwise use the standard downloads. The internal studio and utilities ask search engines not to index them. If the Quarto site is published publicly, the studio and tools may still be reachable — not adding site-wide links is not access control.

## Shared data

| Asset | Use |
| --- | --- |
| `data/characters.json` | Character names, colours, dialogue, stories and orientation counts |
| `data/models/F.glb` through `Z.glb` (12 files) | Individual character sculptures with their original materials and props |
| `data/models/puzzle.glb` | Clickable collection of 12 named `piece_<ID>` meshes/groups |
| `data/models/kit.glb` | Reusable `cube_<ID>`, `face_<ID>` and `letter_<ID>` groups |
| `data/models/solutions.json` | Width, height, solution ID, level and cell placements |

The character and solution galleries have no duplicate model files, no hard-coded board solution and no procedural substitute for a missing model. The puzzle gallery maps pieces by ID rather than depending on their JSON array order; faces and letters use the first and last cells, as defined by the export. Animation between layouts is a visual transition, not a solving algorithm.

The gallery preserves the GLB materials. Blender procedural textures are not automatically available in the browser. The neutral stage lighting and tray are web-only presentation.
