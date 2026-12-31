# A Forest in a Flower

[Download the desktop browser build](https://github.com/rsingh135/a-forest-in-a-flower/releases/latest) · Built with Astra 6.3, TypeScript, Three.js and Vite.

Start as a strawberry poison frog tadpole in a Costa Rican bromeliad. Swim to the mother at the surface, quiver, switch to her, and climb out. Explore the pool as a mosquito larva or hunt as a damselfly nymph. If the nymph catches you, control passes to the predator.

| Control | Action |
| --- | --- |
| W / S, A / D | Move forward / back, left / right relative to the view |
| Shift | Hold for fine movement |
| P | Photograph the current animal's view; select the photo in the guide to download it |
| Up / Down | Adjust depth as the tadpole or nymph |
| Drag or Left / Right | Orbit the camera |
| Scroll / R | Zoom / recenter behind the animal |
| E | Switch to the nearest animal in range |
| Q | From the nymph, take control of a surviving larva after discovering one |
| F | From the frog's perch, descend to the rainforest; from the clearing, return to the nursery |
| Space | Quiver, climb or descend, dive, or strike |
| G | Pause and revisit discovered forms or rest until morning |

Explore a bromeliad pool, a forest clearing and an underground ant garden as six species in seven playable forms. The pool has several larvae: a successful strike consumes one individual, not the entire population. The field guide remembers the species. New larvae appear over time.

After climbing out as the frog, press F to explore the clearing. Follow the directional lead to the leafcutter ant, cut a fragment and take it to the nest. Fly as the orchid bee (Up/Down changes altitude), collect three scents, or move across the orb-weaver's web with WASD to intercept a fly. Use Space for each animal's action.

After delivering a leaf at the root arch, press Space again to follow it below ground. Move between the green cuttings, the pale fungus bed and the brood. Space performs each step. F takes you back to the trail, even if you haven't finished. The chamber compresses a division of labor among different workers into one playable sequence. The lighting is illustrative; real underground gardens are dark.

One day lasts four minutes. The game saves the expedition and the latest photograph per animal in local browser storage when available. Use the same browser and address to continue. Offline HTML storage depends on browser support and file path. Nothing is uploaded.

Tadpole size changes with age; full metamorphosis and a persistent food web are not simulated. The models and soundscape are procedural, with optional browser speech synthesis and captions. Scale, encounters, time and the ability to change bodies are storytelling devices.

## Development

Use Node 24+ and npm. Run `npm ci` and `npm run dev`. `npm test` runs the simulation tests. `npm run smoke` typechecks, builds, and exercises the opening through the field guide in locally installed Google Chrome with WebGL2. Set `CAPTURE_DIR` to an existing directory to capture frames. CI packages the tested game as a single offline `dist/index.html`.

## References and credits

- [Smithsonian National Museum of Natural History: leafcutter ant agriculture](https://www.smithsonianmag.com/blogs/national-museum-of-natural-history/2022/11/23/how-leafcutter-ants-and-other-culinary-creatures-prepare-a-feast/)

- [Forest Floor](https://polyhaven.com/a/forest_floor), eye-candy.xyz, Poly Haven, CC0. Recompressed color and normal maps.

- [Stynoski & Noble: tadpole begging and maternal visits](https://kerwa.ucr.ac.cr/items/b0249df8-915b-4754-8247-3f02bc68352e)
- [University of British Columbia: bromeliad invertebrates](https://blogs.ubc.ca/costaricapitillafieldguide/)
- [Rainforest Trail](https://polyhaven.com/a/rainforest_trail), Dimitrios Savva and Jarod Guest, Poly Haven, CC0. The background is a resized, softened panorama used for atmosphere, not a location record.
