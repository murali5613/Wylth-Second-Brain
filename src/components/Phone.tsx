import React from 'react';
import {COLORS} from '../tokens';

type Props = {
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

// Phone mock-up frame: white body, dark screen. Children render inside the screen.
export const Phone: React.FC<Props> = ({children, style}) => (
  <div
    style={{
      position: 'absolute',
      width: 420,
      height: 840,
      borderRadius: 56,
      background: COLORS.white,
      padding: 16,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 42,
        background: COLORS.ink,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  </div>
);