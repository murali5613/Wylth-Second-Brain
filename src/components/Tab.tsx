import React from 'react';
import {COLORS, FONT, SIZE} from '../tokens';

type Props = {
  label: string;
  style?: React.CSSProperties;
  accent?: boolean; // teal tab (after state) vs white tab (before state)
};

// A browser-tab / tool chip used in the mock UI.
export const Tab: React.FC<Props> = ({label, style, accent}) => (
  <div
    style={{
      position: 'absolute',
      fontFamily: FONT,
      fontSize: SIZE.small,
      fontWeight: 700,
      color: COLORS.ink,
      background: accent ? COLORS.teal : COLORS.white,
      padding: '10px 20px',
      borderRadius: 14,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {label}
  </div>
);