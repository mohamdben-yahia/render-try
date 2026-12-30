# Bus scene · V7

Run from episode02 with the locked npm dependencies, Chrome and FFmpeg. The renderer uses the existing arm rig and 900-frame French audio cues from v3. V7 projects the lips onto the animated face grid, reshapes the brows, lids and moustache, adds strand reflections and window catchlights, and offsets the head and shoulders during braking and the handoff. These are seated upper-body performances.

The professor holds a tapered takeaway cup throughout. grip.js builds the gripping hand directly in cup coordinates. The wrist anchors the whole assembly through changes in orientation. This replaces the handle and the professor’s generic right hand for this shot. Use the original skinned fingers for free gestures. The student reaches toward the spill and never takes the cup.

- node v7/render.mjs -1 159 256 327 373 399 404 405 526 575 735 writes individual native PNGs to /tmp/bus7-FRAME.png.
- node v7/render.mjs 9 renders frames 405 through 449 into take9.mp4.
- The bus-v7 workflow renders 20 takes of 45 frames, then assembles Bus-V7.mp4 with the unchanged French soundtrack and checks 900 frames and 30 seconds.

All posture curves use absolute sample time. The IK pass starts with the clip pose on each frame. Keep those properties when changing animation or splitting work across jobs.
