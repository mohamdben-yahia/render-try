# Bus V5

Run from episode02. The GitHub Actions workflow renders 20 sections with 45 native 1920 × 1080 frames each. The master uses stream copy and the same recorded voice mix as V4.

- npm ci --ignore-scripts installs the local Three.js and Playwright dependencies. Chrome and FFmpeg must be available.
- node v5/render.mjs -1 150 260 410 writes single PNGs in /tmp.
- node v5/render.mjs 8 encodes frames 360–404 as take8.mp4.

portrait.js provides a directional hair reflection model and a curved eye surface with pupil dilation, eyelid shadow and window reflections. features.js supplies the lips and posture splines. bus.js builds and animates the seated characters, cuts and set. The Blender sleeve armature and dialogue assets live in v3. Animation uses keyed gestures and procedural secondary motion. There are no full-body walking rigs.
