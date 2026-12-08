import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, SAFE, s2f} from '../tokens';
import {TextHook} from '../components/TextHook';
import {Tab} from '../components/Tab';

const TAB_LABELS = ['CAS', 'KMP', 'AMFI', 'Email', 'Sheets', 'Portal B'];

const LAPTOP_W = 760;
const LAPTOP_H = 520;
const LAPTOP_X = (1080 - LAPTOP_W) / 2;
const LAPTOP_Y = 660;

// 0-3s: tabs and forms pile onto a laptop, then at 1.5s they slide off
// and one clean mock dashboard appears.
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const exitAt = s2f(1.5);
  // Everything piled in slides off together at 1.5s.
  const exit = spring({frame: frame - exitAt, fps, config: {damping: 16, stiffness: 110}});
  // The one clean dashboard springs in at the same moment.
  const dash = spring({
    frame: frame - exitAt,
    fps,
    config: {damping: 10, stiffness: 120},
  });
  const dashOpacity = interpolate(frame, [exitAt, exitAt + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink}}>
      <TextHook text="MFDs: Many tabs → One login" />

      {/* Laptop body */}
      <div
        style={{
          position: 'absolute',
          left: LAPTOP_X,
          top: LAPTOP_Y,
          width: LAPTOP_W,
          height: LAPTOP_H,
          borderRadius: 28,
          background: COLORS.white,
          padding: 22,
          boxSizing: 'border-box',
        }}
      >
        {/* Screen */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: 16,
            background: COLORS.ink,
            overflow: 'hidden',
          }}
        >
          {/* Piled tabs + forms: in from 0-1.2s, off at 1.5s */}
          {TAB_LABELS.map((label, i) => {
            const enter = spring({
              frame: frame - s2f(0.1 + i * 0.13),
              fps,
              config: {damping: 12, stiffness: 130},
            });
            const col = i % 3;
            const row = Math.floor(i / 3);
            return (
              <Tab
                key={label}
                label={label}
                accent={i % 2 === 1}
                style={{
                  left: 24 + col * 218,
                  top: 24 + row * 88,
                  opacity:
                    interpolate(enter, [0, 1], [0, 1], {extrapolateRight: 'clamp'}) *
                    (1 - exit),
                  transform: `translateY(${(1 - enter) * -180 - exit * 460}px) rotate(${
                    (1 - enter) * (i % 2 === 0 ? -7 : 7)
                  }deg)`,
                }}
              />
            );
          })}

          {/* One clean mock dashboard, revealed at 1.5s */}
          <div
            style={{
              position: 'absolute',
              inset: 26,
              opacity: dashOpacity,
              transform: `scale(${0.86 + 0.14 * dash})`,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{height: 54, borderRadius: 12, background: COLORS.teal}} />
            <div style={{display: 'flex', gap: 18, flex: 1}}>
              {[0, 1, 2].map((k) => (
                <div
                  key={k}
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    background: COLORS.white,
                    opacity: 0.95 - k * 0.12,
                  }}
                />
              ))}
            </div>
            <div style={{height: 96, borderRadius: 12, background: COLORS.white, opacity: 0.85}} />
          </div>
        </div>
      </div>

      {/* Laptop base */}
      <div
        style={{
          position: 'absolute',
          left: LAPTOP_X - 60,
          top: LAPTOP_Y + LAPTOP_H,
          width: LAPTOP_W + 120,
          height: 26,
          borderRadius: '4px 4px 22px 22px',
          background: COLORS.white,
        }}
      />
      {/* Keep the visual clear of the caption safe zone at the bottom */}
      <div style={{position: 'absolute', left: SAFE.xMin, top: SAFE.yMax, width: 0, height: 0}} />
    </AbsoluteFill>
  );
};