import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, s2f} from '../tokens';
import {TextHook} from '../components/TextHook';
import {Tab} from '../components/Tab';

const TAB_LABELS = ['CAS', 'KMP', 'AMFI', 'Email', 'Sheets', 'Portal B'];
const TAB_POS = [
  {x: 24, y: 24},
  {x: 250, y: 24},
  {x: 476, y: 24},
  {x: 136, y: 116},
  {x: 362, y: 116},
  {x: 24, y: 208},
];

const LAPTOP_W = 760;
const LAPTOP_H = 520;
const LAPTOP_X = (1080 - LAPTOP_W) / 2;
const LAPTOP_Y = 660;

// A paper form icon in the pile (dummy lines only).
const FormIcon: React.FC<{x: number; y: number; rotate: number; opacity: number}> = ({
  x,
  y,
  rotate,
  opacity,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 150,
      height: 190,
      borderRadius: 10,
      background: COLORS.white,
      border: `3px solid ${COLORS.ink}`,
      boxSizing: 'border-box',
      padding: 14,
      opacity,
      transform: `rotate(${rotate}deg)`,
    }}
  >
    {[0, 1, 2, 3].map((line) => (
      <div
        key={line}
        style={{
          height: 8,
          borderRadius: 4,
          background: COLORS.ink,
          opacity: 0.25,
          marginTop: line === 0 ? 0 : 14,
          width: line % 2 === 0 ? '100%' : '70%',
        }}
      />
    ))}
  </div>
);

// 0-3s: tabs and forms are ALREADY piled on the laptop at frame 0; at 1.5s
// they slide off and one clean mock dashboard appears.
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const exitAt = s2f(1.5);
  const exit = spring({frame: frame - exitAt, fps, config: {damping: 16, stiffness: 110}});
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
      <TextHook enterAt={0} text={"MFDs: Many tabs\n→ One login"} />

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
          {/* Pile: present at frame 0, slides off at 1.5s */}
          {TAB_LABELS.map((label, i) => {
            const pos = TAB_POS[i];
            return (
              <Tab
                key={label}
                label={label}
                accent={i % 2 === 1}
                style={{
                  left: pos.x,
                  top: pos.y,
                  opacity: 1 - exit,
                  transform: `translateY(${-exit * 460}px) rotate(${(i % 2 === 0 ? -1 : 1) * 4}deg)`,
                }}
              />
            );
          })}
          <FormIcon x={300} y={210} rotate={5} opacity={1 - exit} />
          <FormIcon x={500} y={230} rotate={-6} opacity={1 - exit} />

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
    </AbsoluteFill>
  );
};