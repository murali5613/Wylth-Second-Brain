import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, SAFE, s2f} from '../tokens';

type Props = {
  text: string;
  enterAt?: number; // seconds, local to the scene
  exitAt?: number; // seconds, local to the scene; fades out before this
};

// Text hook in the upper safe zone. At least 64px (SIZE.hook = 72).
export const TextHook: React.FC<Props> = ({text, enterAt = 0.15, exitAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - s2f(enterAt)),
    fps,
    config: {damping: 11, stiffness: 140},
  });
  // enterAt <= 0 means the hook is visible from frame 0 (scale pops, no fade).
  const inOpacity =
    enterAt <= 0
      ? 1
      : interpolate(frame, [s2f(enterAt), s2f(enterAt) + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const outOpacity =
    exitAt === undefined
      ? 1
      : interpolate(frame, [s2f(exitAt) - 8, s2f(exitAt)], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE.yMin + 20,
        left: SAFE.xMin,
        width: SAFE.xMax - SAFE.xMin,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: inOpacity * outOpacity,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: SIZE.hook,
          lineHeight: 1.15,
          color: COLORS.white,
          textAlign: 'center',
          maxWidth: 920,
          whiteSpace: 'pre-line',
          transform: `scale(${0.82 + 0.18 * pop})`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          marginTop: 18,
          height: 10,
          width: 320 * pop,
          borderRadius: 5,
          background: COLORS.teal,
        }}
      />
    </div>
  );
};