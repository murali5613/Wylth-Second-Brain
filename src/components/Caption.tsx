import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT, SIZE, CAPTION_Y} from '../tokens';

type Props = {
  text: string;
  durationInFrames: number;
};

// One caption segment: bold words in high-contrast pills at CAPTION_Y.
// The "current" word (proportional to time within the segment) is highlighted.
export const Caption: React.FC<Props> = ({text, durationInFrames}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const perWord = Math.max(1, durationInFrames / words.length);
  const active = Math.min(words.length - 1, Math.floor(frame / perWord));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CAPTION_Y - 46,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 10,
        padding: '0 60px',
      }}
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.caption,
            color: i === active ? COLORS.ink : COLORS.white,
            background: i === active ? COLORS.teal : COLORS.ink,
            border: i === active ? 'none' : `2px solid ${COLORS.white}`,
            padding: '6px 16px',
            borderRadius: 16,
            whiteSpace: 'nowrap',
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};