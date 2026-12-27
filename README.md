# Gesture Music Studio (Phase 3: hand tracking)

The live webcam feed appears in the studio stage with MediaPipe hand tracking drawn over it.
Video is processed only in your browser and is never uploaded or recorded. Sound is not
implemented yet; notes and takes are sample data.

The hand model (about 8 MB) is downloaded from Google the first time you start the studio,
so that needs an internet connection. `@mediapipe/tasks-vision` is pinned to 0.10.32;
later releases report usage metrics to Google, so check that before upgrading.

Camera access works on `http://localhost` or HTTPS, not on a plain `http://` network address.

## Run

```bash
npm install
npm run dev
```

Needs Node.js 20.19+ or 22.12+. `npm run build` creates a production build in `dist/`.

## Structure

All project files sit together in this one folder. Run the commands above from here.

## Planned gesture mapping (shown in the UI, not implemented)

- Left hand: height picks the chord.
- Right hand: height picks the note, pinch distance sets volume.
