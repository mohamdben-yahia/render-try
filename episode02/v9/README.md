# Bus scene · V9

Run from episode02 with the locked npm dependencies, Chrome and FFmpeg. The renderer uses the existing arm rig and 900-frame French audio cues from v3. V9 uses relative jaw and cheek deformation so a smile can overlap a speech pose. Mouth contours drive a recess in the face, with tongue lift, tooth exposure and rounded vowels driven by French speech cues. Eyes use animated lid margins, glance-dependent opening and a curved shadow. Head turns and shoulder movements overlap, with a delayed response in the hair. The actors have seated upper-body rigs.

The professor holds a tapered takeaway cup throughout. grip.js uses the wrist as an anchor and samples the tapered wall, band and edges for pad contact. The index pad rolls and settles as the professor offers the cup. Each digit has its own timing, flexion and pressure during braking, the offer, sneeze and recovery. Nail surfaces follow the last joint. The hand uses authored motion in cup coordinates, with no dynamic transfer. Use the original skinned hand for free gestures. The insert on frames 310–338 shows the fingers relaxing.

- node v9/render.mjs -1 150 159 170 256 327 373 399 404 405 526 575 735 writes individual native PNGs to /tmp/bus9-FRAME.png.
- node v9/render.mjs 3 renders frames 135 through 179 into take3.mp4.
- The bus-v9 workflow renders 20 takes of 45 frames, then assembles Bus-V9.mp4 with the unchanged French soundtrack and checks 900 frames and 30 seconds.

All posture curves use absolute sample time. The IK pass starts with the clip pose on each frame. Keep those properties when changing animation or splitting work across jobs.
