import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, s2f} from '../tokens';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// 38-43s CTA: end card with the official Wylth logo (38), web address slides
// in with an underline (40.5). The real logo appears ONLY here.
export const Scene5CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const logoIn = spring({
    frame: Math.max(0, frame - s2f(0.2)),
    fps,
    config: {damping: 10, stiffness: 110},
  });
  const urlSlide = interpolate(t, [2.5, 3.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const underline = spring({
    frame: Math.max(0, frame - s2f(3.0)),
    fps,
    config: {damping: 14, stiffness: 120},
  });

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink}}>
      <Img
        src={staticFile('brand/wylth_logo.png')}
        style={{
          position: 'absolute',
          left: (1080 - 380) / 2,
          top: 600,
          width: 380,
          height: 380,
          borderRadius: 48,
          opacity: interpolate(logoIn, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'}),
          transform: `scale(${0.7 + 0.3 * clamp01(logoIn)})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.hook,
            color: COLORS.white,
            opacity: urlSlide,
            transform: `translateX(${(1 - urlSlide) * 420}px)`,
          }}
        >
          wylth.com
        </div>
        <div
          style={{
            marginTop: 18,
            height: 10,
            width: 420 * clamp01(underline),
            borderRadius: 5,
            background: COLORS.teal,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};