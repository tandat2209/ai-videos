import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import theme from '../../../config/visual-theme.json';

const stars = Array.from({length: 64}, (_, i) => ({x: ((i * 73.137) % 100) / 100,
  y: ((i * 37.731 + 13) % 100) / 100, radius: i % 9 === 0 ? 2 : 1}));

export const Background = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 68% 44%, #12304b 0%, ${theme.navy} 53%, #040c18 100%)`}}>
    <svg width={width} height={height} style={{position: 'absolute'}}>
      <defs><pattern id="science-grid" width="90" height="90" patternUnits="userSpaceOnUse">
        <path d="M 90 0 L 0 0 0 90" fill="none" stroke="#6cc3ed" strokeWidth="0.6" opacity="0.09" />
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#science-grid)" />
      {stars.map((s, i) => <circle key={i} cx={s.x * width} cy={s.y * height} r={s.radius}
        fill="#d4eaff" opacity={0.12 + (i % 5) * 0.025 + Math.sin(frame / 100 + i) * 0.015} />)}
    </svg>
  </AbsoluteFill>;
};
