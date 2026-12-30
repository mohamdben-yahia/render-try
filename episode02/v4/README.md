# Bus V4

This shot uses the same spoken track, timed word poses and Blender arm rig as V3. The face, hair, pose curves, light, stage and camera are generated in Three.js. All animation is sampled from absolute frame numbers so that the 20 Actions workers can start independently.

Run from episode02 with Chrome, npm dependencies and FFmpeg installed.

- node v4/render.mjs -1 155 250 411 renders individual PNG checks under /tmp.
- node v4/render.mjs 0 encodes frames 0–44. Use indices 0–19 for the whole 30 seconds.
- v4/features.js contains the mouth geometry, actor posture keys and interpolation. v4/bus.js contains the rest of the character builder and the camera cuts.

The two seated characters use upper-body animation. The authored weight transfers and gestures are specific to the bus scene. There is no walking rig or captured performance.
