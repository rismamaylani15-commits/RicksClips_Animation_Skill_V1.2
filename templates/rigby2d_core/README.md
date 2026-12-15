# rigby2d_core (vendored)

The Rigby2D runtime (`src/core`) and its ZIP reader/writer (`src/editor/zip.js`), copied unchanged from
https://github.com/rismamaylani15-commits/rigby2d (fork of jaisurya-dev-art/rigby2d), commit in `UPSTREAM_COMMIT`.
Licensed MIT OR Apache-2.0 (`LICENSE-MIT`, `LICENSE-APACHE`).

It is the animation engine for every character in this skill: `templates/rigby_rig/` builds one rig per
character, every move and every face is a Rigby2D animation, and `templates/threejs_film/puppets.mjs`
draws each frame from the pose this runtime computes. Do not edit these files; update them by copying
a newer `src/core` from the fork.
