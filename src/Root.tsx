import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {WIDTH, HEIGHT, FPS, TOTAL_FRAMES} from './tokens';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Reel"
      component={Reel}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};