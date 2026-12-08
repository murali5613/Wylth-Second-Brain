# CLAUDE.md (Remotion project: Wylth reel)

Put this file in the ROOT of the Remotion project. Claude Code reads it automatically. Keep it short: a local model has a small effective context, so do not paste more rules than this.

## Goal
One 43-second vertical reel, 1080x1920, 30fps, animated graphics only. The script, timings and on-screen text live in `script.md`. Never invent copy: take every word from `script.md`.

## Hard content rules
- Mock UI only, dummy data ("A. Client", "Platform A", "Platform B").
- No fund names, returns, XIRR, third-party logos, prices or ratings.
- Do NOT put a "Wylth" name or logo inside the mock dashboard. The real Wylth logo appears only on the end card (use the official asset file in /public/brand/, never a hand-drawn imitation).
- Keep exact on-screen text from script.md, including "MFDs: Many tabs → One login".

## Project structure (keep files small, one scene per file)
- src/tokens.ts : colors, fonts, sizes, safe zones (single source of truth, see below)
- src/scenes/Scene1Hook.tsx ... Scene5CTA.tsx : one file per scene, each under ~150 lines
- src/components/ : Caption.tsx, TextHook.tsx, Tab.tsx, Phone.tsx, Card.tsx
- src/captions.json : [{ "text": "...", "start": 0.0, "end": 1.4 }] in seconds, from the audio
- src/Reel.tsx : composes scenes with <Sequence from={frame} durationInFrames={n}>
- public/audio/voiceover.wav : the final voiceover
- public/brand/ : official logo files

## Design tokens (src/tokens.ts)
- Canvas 1080x1920, 30fps.
- Safe zone for anything important: x from 60 to 1020, y from 250 to 1450. Platform UI covers the top ~250px and the bottom ~450px, so keep captions and key visuals inside (common reel guidance; verify by previewing in the real app).
- Captions: Y centre about 1330, 56-64px, bold, high-contrast background pill.
- Text hook: at least 64px, in the upper safe zone, visible from frame 0 to 3.0s.
- Main illustrations should fill at least 60% of the frame width. Avoid big empty areas.
- Use ONE font family, at most 3 sizes, and 4 colors from tokens.ts. No hard-coded colors in scenes.

## Motion rules
- Use spring() or interpolate() with easing. No linear slides.
- A visual change at least every 2.5 seconds. No scene may be blank for more than 0.5s.
- Define all timing in seconds in one place and convert with fps. Do not scatter frame numbers.

## Working method (follow every time)
1. Work on ONE scene per request. Do not rewrite files you were not asked to change.
2. After each change run: `npx tsc --noEmit`
3. Render stills to check: `npx remotion still Reel out/s1.png --frame=45` (also frames at the scene start, middle and end).
4. Look at the stills before reporting done. Check for overlap, empty frames, text outside the safe zone.
5. Only when all scenes pass, render: `npx remotion render Reel out/reel.mp4`
6. Check the output: `ffprobe -v error -show_entries format=duration:stream=width,height,codec_name -of default=nw=1 out/reel.mp4`. Expected: about 43s, 1080x1920, with an audio stream that is NOT silent.
7. Commit after each working scene: `git add -A && git commit -m "scene N ok"`.

## Audio and captions
- Voiceover is a recorded WAV in public/audio. Use <Audio src={staticFile("audio/voiceover.wav")} />.
- Caption timings come from captions.json, generated from the voiceover with a local speech-to-text tool (for example whisper.cpp with word timestamps). Never guess timings.
- Show at most 5-6 words at a time, and highlight the current word if time permits.

## When stuck
If an error repeats twice, stop, paste the exact error and the relevant 20 lines, and propose one fix. Do not rewrite the whole scene.
