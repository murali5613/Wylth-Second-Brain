import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, s2f} from '../tokens';
import {TextHook} from '../components/TextHook';
import {Card} from '../components/Card';

const TILES = ['Clients', 'Transactions', 'Research', 'Reports', 'Compliance'];

const DASH_X = 160;
const DASH_Y = 560;
const DASH_W = 760;
const DASH_H = 700;

// Tile layout inside the dashboard: 3 on top row, 2 centered below.
const TILE_POS = [
  {x: 24, y: 104},
  {x: 268, y: 104},
  {x: 512, y: 104},
  {x: 146, y: 292},
  {x: 390, y: 292},
];

// 12-25s "After": dashboard opens (12), tiles light up (14.5), two holdings
// blocks slide together (17) into one view (19), client card (20.5),
// Client Pulse flag pops on (23).
export const Scene3Shift: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const dashIn = spring({frame: Math.max(0, frame), fps, config: {damping: 13, stiffness: 100}});
  // Ramp the dashboard OUT before the holdings blocks slide in (win() is a
  // window, not a ramp, so use interpolate for a one-way fade).
  const dashFade = interpolate(t, [4.5, 5.0], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const dashOpacity = Math.min(1, dashIn) * dashFade;

  // Holdings blocks: phase A slides them in from off-screen, phase B makes
  // their inner edges meet edge-to-edge. At the meet moment the one-view
  // panel appears with the SAME footprint and a scale punch — a cut, not a
  // crossfade, so the merge reads as two cards sliding together.
  const pA = interpolate(t, [5, 6.2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const pB = interpolate(t, [6.2, 7.0], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const blocksVisible = t >= 4.9 && t < 7.0;
  const mergePulse = Math.min(1, spring({frame: frame - s2f(7), fps, config: {damping: 9, stiffness: 140}}));
  const panelScale = 1.06 - 0.06 * mergePulse;
  const oneViewOpacity =
    t < 7
      ? 0
      : interpolate(t, [8.7, 9.2], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  // Dummy client card (local 8.6) and Client Pulse flag (local 11).
  const cardIn = spring({frame: frame - s2f(8.6), fps, config: {damping: 10, stiffness: 130}});
  const cardOpacity = interpolate(t, [8.5, 8.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flagIn = spring({frame: frame - s2f(11), fps, config: {damping: 7, stiffness: 170}});

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink}}>
      <TextHook text="After: One place" enterAt={0.1} exitAt={4.9} />
      <TextHook text="One view" enterAt={5.0} exitAt={8.5} />
      <TextHook text="Client Pulse" enterAt={8.6} />

      {/* Dashboard opens */}
      <div
        style={{
          position: 'absolute',
          left: DASH_X,
          top: DASH_Y,
          width: DASH_W,
          height: DASH_H,
          borderRadius: 24,
          background: COLORS.white,
          opacity: dashOpacity,
          transform: `scale(${0.88 + 0.12 * dashIn})`,
          overflow: 'hidden',
        }}
      >
        <div style={{height: 60, background: COLORS.teal}} />
        {TILES.map((label, i) => {
          const lit = spring({
            frame: frame - s2f(2.5 + i * 0.3),
            fps,
            config: {damping: 12, stiffness: 130},
          });
          const litOpacity = interpolate(lit, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
          const pulse = 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, lit)) * Math.PI);
          const pos = TILE_POS[i];
          return (
            <div
              key={label}
              style={{
                position: 'absolute',
                left: pos.x,
                top: pos.y,
                width: 224,
                height: 150,
                borderRadius: 16,
                border: `3px solid ${COLORS.ink}`,
                boxSizing: 'border-box',
                background: COLORS.white,
                transform: `scale(${pulse})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 13,
                  background: COLORS.teal,
                  opacity: litOpacity,
                }}
              />
              <span
                style={{
                  position: 'relative',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: SIZE.small - 6,
                  color: COLORS.ink,
                  textAlign: 'center',
                  padding: '0 10px',
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Two holdings blocks slide together */}
      <div style={{position: 'absolute', inset: 0, opacity: blocksVisible ? 1 : 0}}>
        {(['Platform A', 'Platform B'] as const).map((name, i) => {
          const x =
            i === 0
              ? t < 6.2
                ? -400 + 600 * pA
                : 200 - 20 * pB
              : t < 6.2
                ? 1120 - 520 * pA
                : 600 - 60 * pB;
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: x,
                top: 640,
                width: 360,
                height: 300,
                borderRadius: 20,
                background: COLORS.white,
                border: `4px solid ${COLORS.ink}`,
                boxSizing: 'border-box',
                padding: '18px 20px',
              }}
            >
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: SIZE.small,
                  color: COLORS.ink,
                  background: COLORS.teal,
                  borderRadius: 10,
                  padding: '6px 12px',
                  display: 'inline-block',
                }}
              >
                {name}
              </div>
              {Array.from({length: 3}).map((_, r) => (
                <div
                  key={r}
                  style={{
                    height: 16,
                    borderRadius: 8,
                    background: COLORS.ink,
                    opacity: 0.2,
                    marginTop: 20,
                    width: r % 2 === 0 ? '85%' : '55%',
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* They form one view */}
      <div
        style={{
          position: 'absolute',
          left: 180,
          top: 640,
          width: 720,
          height: 300,
          borderRadius: 20,
          background: COLORS.white,
          opacity: oneViewOpacity,
          transform: `scale(${panelScale})`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 64,
            background: COLORS.teal,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.small,
            color: COLORS.ink,
          }}
        >
          One view
        </div>
        <div style={{display: 'flex', gap: 20, padding: 24}}>
          {[0, 1, 2].map((k) => (
            <div
              key={k}
              style={{
                flex: 1,
                height: 150,
                borderRadius: 14,
                border: `3px solid ${COLORS.ink}`,
                opacity: 0.85 - k * 0.15,
                boxSizing: 'border-box',
              }}
            />
          ))}
        </div>
      </div>

      {/* Dummy client card + Client Pulse flag */}
      <div style={{position: 'absolute', inset: 0, opacity: cardOpacity}}>
        <Card
          title="A. Client"
          rows={['Folio 1', 'Folio 2']}
          style={{
            left: 260,
            top: 660,
            width: 560,
            transform: `scale(${0.85 + 0.15 * cardIn})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 700,
            top: 620,
            background: COLORS.amber,
            color: COLORS.ink,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.small,
            padding: '12px 20px',
            borderRadius: 999,
            transform: `scale(${flagIn}) rotate(${(1 - flagIn) * -12}deg)`,
          }}
        >
          ⚑ Client Pulse
        </div>
      </div>
    </AbsoluteFill>
  );
};