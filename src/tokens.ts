// Single source of truth: colors, fonts, sizes, safe zones, timing.
// Scenes must not hard-code colors, sizes or frame numbers.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_S = 43;
export const TOTAL_FRAMES = DURATION_S * FPS; // 1290

// All timing is defined here, in seconds. Convert with s2f().
export const S = {
  hook: {start: 0, end: 3},
  problem: {start: 3, end: 12},
  shift: {start: 12, end: 25},
  result: {start: 25, end: 38},
  cta: {start: 38, end: 43},
} as const;

export const s2f = (seconds: number): number => Math.round(seconds * FPS);

// Platform UI covers the top ~250px and the bottom ~450px.
// Keep captions and key visuals inside this safe zone.
export const SAFE = {xMin: 60, xMax: 1020, yMin: 250, yMax: 1450};
export const CAPTION_Y = 1330;

// The only 4 colors in the reel.
export const COLORS = {
  ink: '#0B1526', // dark background / text on light
  teal: '#00BAB3', // brand teal, sampled from the official logo
  white: '#FFFFFF',
  amber: '#F5A623', // alert / flag accent only
} as const;

// ONE font family, at most 3 sizes.
export const FONT = 'Arial, Helvetica, sans-serif';
export const SIZE = {
  hook: 72, // text hooks (>= 64px)
  caption: 56, // captions
  small: 36, // labels inside mock UI
} as const;