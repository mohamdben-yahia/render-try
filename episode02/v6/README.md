# Bus scene · V6

Run from episode02 with the locked npm dependencies, Chrome and FFmpeg. The renderer uses the existing arm rig and 900-frame French audio cues from v3. V6 adds a cheek-following stubble layer, new nose and jaw surfaces, revised clumps and fibre shading, iris parallax, a damped head response and a short inverse kinematics reach for the coffee. These are seated upper-body performances.

- node v6/render.mjs -1 117 163 375 526 585 writes individual native PNGs to /tmp/bus6-FRAME.png.
- node v6/render.mjs 12 renders frames 540 through 584 into take12.mp4.
- The bus-v6 workflow renders 20 takes of 45 frames, then assembles Bus-V6.mp4 with the V5 soundtrack and checks 900 frames and 30 seconds.

All posture curves use absolute sample time. The IK pass starts with the clip pose on each frame. Keep those properties when changing animation or splitting work across jobs.
