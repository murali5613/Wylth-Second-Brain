import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, s2f} from '../tokens';
import {TextHook} from '../components/TextHook';

// Window helper: 0 -> 1 -> 0 across [a, b] with eased edges.
const win = (t: number, a: number, b: number, fade = 0.3): number =>
  interpolate(t, [a, a + fade, b - fade, b], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const PAPER_W = 240;
const PAPER_H = 300;
const FILLED_CELLS = new Set(['1-1', '2-3', '3-0', '4-2', '5-3', '6-1']);

// 3-12s "Before": paper forms stack (3s), spreadsheet scrolls (5s),
// two mismatched holdings screens (7s), report envelopes leave one by one (9.5s).
export const Scene2Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Beat 1: paper forms stack up (local 0-2s)
  const formsOpacity = win(t, 0, 2.1);
  // Beat 2: spreadsheet scrolls (local 2-4s)
  const sheetOpacity = win(t, 2, 4.1);
  const sheetScroll = interpolate(t, [2, 4], [0, 130], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  // Beat 3: two holdings screens that don't match (local 4-6.5s)
  const platOpacity = win(t, 4, 6.6);
  const platL = spring({frame: frame - s2f(4), fps, config: {damping: 13, stiffness: 110}});
  const platR = spring({frame: frame - s2f(4.1), fps, config: {damping: 13, stiffness: 110}});
  // Beat 4: report envelopes leave one at a time (local 6.5-9s)
  const envOpacity = win(t, 6.5, 9, 0.2);

  const centerX = (1080 - 700) / 2;

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink}}>
      <TextHook text="Before" />

      {/* 1. Paper form icons stacking up */}
      <div style={{position: 'absolute', inset: 0, opacity: formsOpacity}}>
        {[0, 1, 2, 3].map((i) => {
          const drop = spring({
            frame: frame - s2f(0.1 + i * 0.35),
            fps,
            config: {damping: 12, stiffness: 120},
          });
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: centerX + 60 + i * 90 - 130,
                top: 700 + (i % 2) * 60,
                width: PAPER_W,
                height: PAPER_H,
                borderRadius: 14,
                background: COLORS.white,
                border: `4px solid ${COLORS.ink}`,
                transform: `translateY(${(1 - drop) * -300}px) rotate(${(i - 1.5) * 5}deg)`,
                padding: 24,
                boxSizing: 'border-box',
              }}
            >
              {[0, 1, 2, 3, 4].map((line) => (
                <div
                  key={line}
                  style={{
                    height: 12,
                    borderRadius: 6,
                    background: COLORS.ink,
                    opacity: 0.25,
                    marginTop: line === 0 ? 0 : 22,
                    width: line % 2 === 0 ? '100%' : '70%',
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* 2. Mock spreadsheet scrolling */}
      <div style={{position: 'absolute', left: centerX, top: 560, width: 700, opacity: sheetOpacity}}>
        <div
          style={{
            height: 620,
            borderRadius: 20,
            background: COLORS.white,
            overflow: 'hidden',
            border: `4px solid ${COLORS.ink}`,
            boxSizing: 'border-box',
          }}
        >
          <div style={{height: 64, background: COLORS.teal}} />
          <div style={{transform: `translateY(${-sheetScroll}px)`}}>
            {Array.from({length: 10}).map((_, row) => (
              <div key={row} style={{display: 'flex', height: 72}}>
                {[0, 1, 2, 3].map((col) => {
                  const filled = FILLED_CELLS.has(`${row}-${col}`);
                  return (
                    <div
                      key={col}
                      style={{
                        flex: 1,
                        borderTop: `2px solid ${COLORS.ink}`,
                        borderLeft: col === 0 ? 'none' : `2px solid ${COLORS.ink}`,
                        background: filled ? COLORS.teal : 'transparent',
                        opacity: filled ? 1 : 0.45,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Two holdings screens that don't match */}
      <div style={{position: 'absolute', inset: 0, opacity: platOpacity}}>
        {(['Platform A', 'Platform B'] as const).map((name, i) => {
          const rows = i === 0 ? 4 : 2; // deliberately mismatched
          // Slide in from off-screen to side-by-side in the middle.
          const x = i === 0 ? -380 + 550 * platL : 1120 - 540 * platR;
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: x,
                top: 620,
                width: 330,
                borderRadius: 20,
                background: COLORS.white,
                border: `4px solid ${COLORS.ink}`,
                padding: '18px 20px',
                boxSizing: 'border-box',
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
              {Array.from({length: rows}).map((_, r) => (
                <div
                  key={r}
                  style={{
                    height: 16,
                    borderRadius: 8,
                    background: COLORS.ink,
                    opacity: 0.2,
                    marginTop: 18,
                    width: r % 2 === 0 ? '90%' : '60%',
                  }}
                />
              ))}
            </div>
          );
        })}
        {/* Mismatch badge */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 44,
            top: 620 + 240,
            width: 88,
            height: 88,
            borderRadius: 44,
            background: COLORS.amber,
            color: COLORS.ink,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.hook,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${platL})`,
          }}
        >
          ≠
        </div>
      </div>

      {/* 4. Report envelopes leaving one at a time */}
      <div style={{position: 'absolute', inset: 0, opacity: envOpacity}}>
        {[0, 1, 2].map((i) => {
          const fly = interpolate(t, [6.6 + i * 0.7, 8.2 + i * 0.7], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.in(Easing.cubic),
          });
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: centerX + 140 + i * 40,
                top: 760 + i * 130,
                width: 260,
                height: 160,
                opacity: 1 - fly,
                transform: `translate(${fly * 700}px, ${-fly * 220}px) rotate(${fly * 14}deg)`,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 14,
                  background: COLORS.white,
                  border: `4px solid ${COLORS.ink}`,
                  boxSizing: 'border-box',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Envelope flap */}
                <div
                  style={{
                    position: 'absolute',
                    top: -4,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 0,
                    height: 0,
                    borderLeft: '126px solid transparent',
                    borderRight: '126px solid transparent',
                    borderTop: `84px solid ${COLORS.teal}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};