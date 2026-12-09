import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CanvasTexture, SRGBColorSpace} from 'three';
import {circularOrbit} from '../../lib/physics';
import theme from '../../../config/visual-theme.json';

function surfaceTexture(moon = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = moon ? '#b6bec6' : '#17678f';
  ctx.fillRect(0, 0, 1024, 512);
  if (moon) {
    for (let i = 0; i < 80; i++) {
      const x = (i * 137.71) % 1024;
      const y = (i * 83.13 + 40) % 512;
      const r = 4 + (i * 17) % 26;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#83909c55'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#d5dde066'; ctx.stroke();
    }
  } else {
    // Original, deliberately schematic silhouettes; not a geographic dataset.
    const lands = [
      [-168,70,-145,60,-127,54,-124,40,-108,30,-100,18,-85,10,-78,24,-60,45,-53,57,-83,72,-130,73],
      [-81,12,-67,10,-51,-2,-35,-8,-42,-23,-54,-56,-69,-49,-77,-15],
      [-18,35,10,37,34,30,42,14,51,11,43,-12,28,-35,15,-30,6,-2,-15,10],
      [32,60,65,72,125,70,165,55,140,40,120,20,104,4,80,7,60,27,42,43],
      [-10,36,-12,57,9,72,34,67,40,45,22,36],
      [113,-12,139,-10,153,-25,146,-39,115,-35],
      [-53,60,-23,75,-34,83,-60,80],
    ];
    ctx.fillStyle = '#74bdab';
    for (const points of lands) {
      ctx.beginPath();
      for (let i = 0; i < points.length; i += 2) {
        const x = (points[i] + 180) / 360 * 1024;
        const y = (90 - points[i + 1]) / 180 * 512;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#c2d8de'; ctx.fillRect(0, 500, 1024, 12);
    ctx.strokeStyle = '#b4f3ed22'; ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 1024 / 12) {ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();}
    for (let y = 0; y < 512; y += 512 / 6) {ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();}
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Globe() {
  const map = useMemo(() => surfaceTexture(), []);
  return <group rotation={[0.12, -1.4, -.18]}>
    <mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial map={map} roughness={.8} metalness={.02} /></mesh>
    <mesh><sphereGeometry args={[1.065, 48, 24]} /><meshBasicMaterial color={theme.cyan} transparent opacity={.065} /></mesh>
  </group>;
}

export function EarthMoon3D() {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const moonMap = useMemo(() => surfaceTexture(true), []);
  const orbit = circularOrbit(frame / fps * .32, 1, 1, .6);
  const points = useMemo(() => new Float32Array(Array.from({length: 128}, (_, i) => {
    const p = circularOrbit(i / 128 * 2 * Math.PI).position;
    return [p.x * 2.75, 0, p.y * 2.75];
  }).flat()), []);
  return <ThreeCanvas width={width > height ? 850 : 1000} height={width > height ? 612 : 720} camera={{position: [0, 3.1, 7.4], fov: 45}}
    style={{background: 'transparent'}} gl={{alpha: true, antialias: true}} dpr={1}>
    <ambientLight intensity={.6} />
    <directionalLight position={[-4, 4, 5]} intensity={3.1} color="#d4f7ff" />
    <directionalLight position={[5, -1, -3]} intensity={.5} color={theme.cyan} />
    <Globe />
    <lineLoop><bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
      <lineBasicMaterial color={theme.cyan} transparent opacity={.42} /></lineLoop>
    <mesh position={[orbit.position.x * 2.75, 0, orbit.position.y * 2.75]} rotation={[.3, frame / fps * .04, 0]}>
      <sphereGeometry args={[.28, 32, 24]} /><meshStandardMaterial map={moonMap} roughness={.95} />
    </mesh>
  </ThreeCanvas>;
}
