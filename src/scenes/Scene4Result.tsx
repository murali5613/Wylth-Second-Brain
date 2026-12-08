import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, SIZE, s2f} from '../tokens';
import {TextHook} from '../components/TextHook';
import {Phone} from '../components/Phone';
import {Card} from '../components/Card';
import {Tab} from '../components/Tab';

const CALL_PATH =
  'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// 25-38s "Result": flagged card becomes a call icon (25), the icon becomes a
// phone mock-up (27.5), "Your Logo" drops in (30), "Your Name" appears (32),
// extra tabs fold into one (33.5), two chat bubbles pop (36).
export const Scene4Result: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const cardOut = interpolate(t, [0, 0.5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const iconIn = spring({frame: frame - s2f(0.5), fps, config: {damping: 9, stiffness: 140}});
  const iconOut = interpolate(t, [2.5, 2.9], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phoneIn = spring({frame: frame - s2f(2.6), fps, config: {damping: 12, stiffness: 110}});
  const logoDrop = spring({frame: frame - s2f(5), fps, config: {damping: 8, stiffness: 120}});
  const nameIn = spring({frame: frame - s2f(7), fps, config: {damping: 12, stiffness: 130}});

  const fold = (i: number) =>
    interpolate(t, [8.6 + i * 0.35, 9.4 + i * 0.35], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    });
  const lastTabTeal = interpolate(t, [9.8, 10.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bubble = (i: number) =>
    spring({frame: frame - s2f(11.1 + i * 0.6), fps, config: {damping: 8, stiffness: 160}});

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink}}>
      <TextHook text="Your brand. Your clients." />

      {/* Flagged client card shrinks away into the call icon */}
      <div style={{position: 'absolute', inset: 0, opacity: cardOut}}>
        <Card
          title="A. Client"
          rows={['Folio 1', 'Folio 2']}
          style={{left: 260, top: 660, width: 560}}
        />
        <div
          style={{
            position: 'absolute',
            left: 700,
            top: 620,
            background: COLORS.amber,
            color: COLORS.ink,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.small,
            padding: '12px 20px',
            borderRadius: 999,
          }}
        >
          ⚑ Client Pulse
        </div>
      </div>

      {/* Phone-call icon */}
      <div
        style={{
          position: 'absolute',
          left: 420,
          top: 660,
          width: 240,
          height: 240,
          borderRadius: 120,
          background: COLORS.teal,
          opacity: iconOut,
          transform: `scale(${clamp01(iconIn) * iconOut + (1 - iconOut) * 0})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24" fill={COLORS.white}>
          <path d={CALL_PATH} />
        </svg>
      </div>

      {/* Phone mock-up with the white-label app */}
      <Phone
        style={{
          left: 350,
          top: 500,
          width: 380,
          height: 760,
          opacity: interpolate(phoneIn, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
          transform: `scale(${0.85 + 0.15 * clamp01(phoneIn)})`,
        }}
      >
        {/* "Your Logo" placeholder drops in */}
        <div
          style={{
            position: 'absolute',
            left: 44,
            top: 56,
            width: 260,
            height: 130,
            borderRadius: 18,
            border: `4px dashed ${COLORS.white}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.small,
            color: COLORS.white,
            opacity: interpolate(logoDrop, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
            transform: `translateY(${(1 - clamp01(logoDrop)) * -220}px)`,
          }}
        >
          Your Logo
        </div>
        {/* "Your Name" appears on the app */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 220,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: SIZE.small,
            color: COLORS.white,
            opacity: clamp01(nameIn),
            transform: `scale(${0.8 + 0.2 * clamp01(nameIn)})`,
          }}
        >
          Your Name
        </div>
        {/* Mock cards below logo and name (dummy data) */}
        {['A. Client', 'B. Client', 'C. Client'].map((name, i) => (
          <div
            key={name}
            style={{
              position: 'absolute',
              left: 24,
              top: 300 + i * 112,
              width: 300,
              height: 96,
              borderRadius: 14,
              background: COLORS.white,
              padding: '12px 16px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: SIZE.small,
                color: COLORS.ink,
              }}
            >
              {name}
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 4,
                background: COLORS.ink,
                opacity: 0.25,
                marginTop: 10,
                width: '70%',
              }}
            />
            <div
              style={{
                height: 8,
                borderRadius: 4,
                background: COLORS.ink,
                opacity: 0.18,
                marginTop: 8,
                width: '45%',
              }}
            />
          </div>
        ))}
        {/* Two chat bubbles pop up */}
        <div
          style={{
            position: 'absolute',
            left: 22,
            bottom: 150,
            background: COLORS.white,
            color: COLORS.ink,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: SIZE.small,
            padding: '14px 22px',
            borderRadius: '22px 22px 22px 6px',
            transform: `scale(${clamp01(bubble(0))})`,
            transformOrigin: 'bottom left',
          }}
        >
          Hi
        </div>
        <div
          style={{
            position: 'absolute',
            right: 22,
            bottom: 60,
            background: COLORS.teal,
            color: COLORS.ink,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: SIZE.small,
            padding: '14px 22px',
            borderRadius: '22px 22px 6px 22px',
            transform: `scale(${clamp01(bubble(1))})`,
            transformOrigin: 'bottom right',
          }}
        >
          Hello!
        </div>
      </Phone>

      {/* Extra tabs fold into one */}
      {[0, 1, 2].map((i) => (
        <Tab
          key={i}
          label={['Portal A', 'Portal B', 'Email'][i]}
          style={{
            left: 780,
            top: 580 + i * 84,
            width: 200,
            boxSizing: 'border-box',
            transform: `scaleX(${1 - fold(i)})`,
            transformOrigin: 'left center',
            opacity: 1 - fold(i) * 0.6,
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 780, top: 580 + 3 * 84, width: 200, height: 56}}>
        <Tab
          label="App"
          style={{position: 'absolute', inset: 0, opacity: lastTabTeal}}
          accent
        />
        <Tab label="App" style={{position: 'absolute', inset: 0, opacity: 1 - lastTabTeal}} />
      </div>
    </AbsoluteFill>
  );
};