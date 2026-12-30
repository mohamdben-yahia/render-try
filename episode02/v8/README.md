# Bus scene · V8

Run from episode02 with the locked npm dependencies, Chrome and FFmpeg. The renderer uses the existing arm rig and 900-frame French audio cues from v3. V8 directs each eye toward the other actor or the cup after both actors are posed. Eyelids follow vertical gaze. Hair wisps move with their guide locks. Short overlapping shoulder and head gestures follow the dialogue. These are seated upper-body performances.

The professor holds a tapered takeaway cup throughout. grip.js uses the wrist as an anchor and samples the tapered wall, band and edges for pad contact. Each digit has its own timing, flexion and pressure during braking, the offer, sneeze and recovery. Nail surfaces follow the last joint. The hand uses authored motion in cup coordinates, with no dynamic transfer. Use the original skinned hand for free gestures. The insert on frames 310–338 shows the fingers relaxing.

- node v8/render.mjs -1 159 256 327 373 399 404 405 526 575 735 writes individual native PNGs to /tmp/bus8-FRAME.png.
- node v8/render.mjs 7 renders frames 315 through 359 into take7.mp4.
- The bus-v8 workflow renders 20 takes of 45 frames, then assembles Bus-V8.mp4 with the unchanged French soundtrack and checks 900 frames and 30 seconds.

All posture curves use absolute sample time. The IK pass starts with the clip pose on each frame. Keep those properties when changing animation or splitting work across jobs.
