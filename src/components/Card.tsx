import React from 'react';
import {COLORS, FONT, SIZE} from '../tokens';

type Props = {
  title: string;
  rows?: string[];
  style?: React.CSSProperties;
  accent?: boolean; // teal header instead of white
};

// A generic mock-UI card. Dummy data only.
export const Card: React.FC<Props> = ({title, rows = [], style, accent}) => (
  <div
    style={{
      position: 'absolute',
      background: COLORS.white,
      borderRadius: 20,
      padding: '20px 24px',
      boxSizing: 'border-box',
      ...style,
    }}
  >
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: SIZE.small,
        color: COLORS.ink,
        background: accent ? COLORS.teal : 'transparent',
        borderRadius: 10,
        padding: accent ? '6px 12px' : '0 0 10px 0',
        display: 'inline-block',
      }}
    >
      {title}
    </div>
    {rows.map((row, i) => (
      <div
        key={i}
        style={{
          fontFamily: FONT,
          fontSize: SIZE.small - 6,
          color: COLORS.ink,
          opacity: 0.65,
          marginTop: i === 0 ? 8 : 14,
          borderTop: `2px solid ${COLORS.ink}`,
          paddingTop: 10,
        }}
      >
        {row}
      </div>
    ))}
  </div>
);