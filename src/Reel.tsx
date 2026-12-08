import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import captionsJson from './captions.json';
import {Caption} from './components/Caption';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Problem} from './scenes/Scene2Problem';
import {Scene3Shift} from './scenes/Scene3Shift';
import {Scene4Result} from './scenes/Scene4Result';
import {Scene5CTA} from './scenes/Scene5CTA';
import {S, s2f} from './tokens';

type CaptionData = {text: string; start: number; end: number};
const captions = captionsJson as CaptionData[];

const span = (seg: {start: number; end: number}) => s2f(seg.end) - s2f(seg.start);

export const Reel: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/voiceover.wav')} />

      <Sequence from={s2f(S.hook.start)} durationInFrames={span(S.hook)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={s2f(S.problem.start)} durationInFrames={span(S.problem)}>
        <Scene2Problem />
      </Sequence>
      <Sequence from={s2f(S.shift.start)} durationInFrames={span(S.shift)}>
        <Scene3Shift />
      </Sequence>
      <Sequence from={s2f(S.result.start)} durationInFrames={span(S.result)}>
        <Scene4Result />
      </Sequence>
      <Sequence from={s2f(S.cta.start)} durationInFrames={span(S.cta)}>
        <Scene5CTA />
      </Sequence>

      {captions.map((c, i) => {
        const durationInFrames = s2f(c.end) - s2f(c.start);
        return (
          <Sequence key={`${c.text}-${i}`} from={s2f(c.start)} durationInFrames={durationInFrames}>
            <Caption text={c.text} durationInFrames={durationInFrames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};