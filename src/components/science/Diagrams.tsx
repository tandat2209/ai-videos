import {useId} from 'react';
import {circularOrbit, trajectory} from '../../lib/physics';
import theme from '../../../config/visual-theme.json';

const cyan = theme.cyan;
const yellow = theme.yellow;
const white = theme.white;

export function ForceVector({x, y, dx, dy, color, label}: {x: number; y: number; dx: number; dy: number; color: string; label?: string}) {
  const length = Math.hypot(dx, dy);
  if (length < 1) return null;
  const ux = dx / length;
  const uy = dy / length;
  const endX = x + dx;
  const endY = y + dy;
  return <g>
    <line x1={x} y1={y} x2={endX - ux * 10} y2={endY - uy * 10} stroke={color} strokeWidth="7" strokeLinecap="round" />
    <polygon points={`${endX},${endY} ${endX - ux * 23 - uy * 11},${endY - uy * 23 + ux * 11} ${endX - ux * 23 + uy * 11},${endY - uy * 23 - ux * 11}`} fill={color} />
    {label && <text x={endX + 15} y={endY - 12} fill={color} fontSize="42" fontWeight="700">{label}</text>}
  </g>;
}

export function Earth({x, y, r}: {x: number; y: number; r: number}) {
  const id = useId().replaceAll(':', '');
  return <g>
    <defs>
      <radialGradient id={`ocean-${id}`} cx="30%" cy="25%"><stop stopColor="#53b7cd" /><stop offset="0.6" stopColor="#17608b" /><stop offset="1" stopColor="#0b233b" /></radialGradient>
      <clipPath id={`earth-${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
    </defs>
    <circle cx={x} cy={y} r={r + 8} fill="none" stroke={cyan} strokeWidth="3" opacity="0.2" />
    <circle cx={x} cy={y} r={r} fill={`url(#ocean-${id})`} stroke="#63d3e4" strokeWidth="2" />
    <g clipPath={`url(#earth-${id})`} stroke="#75d3dc" strokeWidth="1.3" opacity="0.23" fill="none">
      {[-0.6, -0.3, 0, 0.3, 0.6].map(n => <ellipse key={n} cx={x} cy={y + r * n} rx={r * Math.sqrt(1 - n * n)} ry={r * 0.12} />)}
      {[0.3, 0.65, 1].map(n => <ellipse key={n} cx={x} cy={y} rx={r * n} ry={r} />)}
    </g>
    <path d={`M ${x - r * .65} ${y - r * .25} q ${r * .25} ${-r * .5} ${r * .48} ${-r * .24} l ${r * .18} ${r * .3} l ${-r * .25} ${r * .34} l ${-r * .13} ${r * .48} l ${-r * .2} ${-r * .28} Z`}
      fill="#62bcac" opacity="0.55" />
    <path d={`M ${x + r * .05} ${y - r * .55} q ${r * .55} ${-r * .22} ${r * .7} ${r * .28} l ${-r * .22} ${r * .28} l ${-r * .2} ${-r * .08} l ${-r * .1} ${r * .43} l ${-r * .2} ${-r * .2} Z`}
      fill="#74c0a0" opacity="0.4" />
  </g>;
}

export function Moon({x, y, r}: {x: number; y: number; r: number}) {
  const id = useId().replaceAll(':', '');
  return <g>
    <defs><radialGradient id={`moon-${id}`} cx="28%" cy="25%"><stop stopColor="#f4f1dd" /><stop offset="0.55" stopColor="#b1b8bf" /><stop offset="1" stopColor="#434e60" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#moon-${id})`} stroke="#cbd9df" strokeWidth="1.1" />
    {[[-.34, -.2, .16], [.22, .36, .19], [.27, -.36, .09], [-.4, .37, .08], [.02, -.02, .1]].map(([a, b, size], i) =>
      <g key={i}><circle cx={x + a * r} cy={y + b * r} r={r * size} fill="#60707e" opacity="0.25" />
        <path d={`M ${x + (a - size) * r} ${y + b * r} a ${size * r} ${size * r} 0 0 1 ${2 * size * r} 0`} fill="none" stroke="#4d5c6b" strokeWidth={r * .025} opacity=".25" /></g>)}
  </g>;
}

export function HookDiagram({time}: {time: number}) {
  const orbit = circularOrbit(time * .16, 1, 1, Math.PI / 4);
  const x = 130 + orbit.position.x * 650;
  const y = 750 - orbit.position.y * 650;
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <circle cx="130" cy="750" r="650" fill="none" stroke={cyan} strokeWidth="2" strokeDasharray="7 14" opacity=".3" />
    <Earth x={130} y={750} r={280} />
    <Moon x={x} y={y} r={170} />
    <ForceVector x={x - orbit.position.x * 175} y={y + orbit.position.y * 175}
      dx={-orbit.position.x * 140} dy={orbit.position.y * 140} color={yellow} />
  </svg>;
}

export function FallingApple({time}: {time: number}) {
  const fall = Math.min(Math.max(time - .25, 0), 1.8);
  const y = Math.min(490, 90 + 125 * fall * fall);
  const opacity = time < 3.1 ? 1 : Math.max(0, 1 - (time - 3.1) * 2);
  const orbit = circularOrbit(Math.max(0, time - 3.1) * .22, 1, 1, .6);
  const moonX = 420 + orbit.position.x * 330;
  const moonY = 420 - orbit.position.y * 330;
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <g opacity={1 - opacity}><Earth x={420} y={420} r={165} /><Moon x={moonX} y={moonY} r={58} />
      <ForceVector x={moonX - orbit.position.x * 63} y={moonY + orbit.position.y * 63}
        dx={-orbit.position.x * 110} dy={orbit.position.y * 110} color={yellow} />
      <text x="190" y="680" fill={yellow} fontSize="38" fontWeight="700">TRỌNG LỰC VẪN TÁC DỤNG</text></g>
    <g opacity={opacity}>
      <path d="M 180 582 Q 500 550 820 582" stroke="#36738c" strokeWidth="3" fill="none" />
      <line x1="500" y1="180" x2="500" y2="520" stroke={yellow} strokeWidth="2" strokeDasharray="5 14" opacity=".25" />
      <g transform={`translate(500 ${y})`}>
        <path d="M 0 -23 C -70 -75 -100 24 -35 66 Q 0 81 28 66 C 96 28 75 -75 0 -23" fill="#ec6265" />
        <path d="M -3 -25 Q -7 -61 12 -73" fill="none" stroke="#bb8c59" strokeWidth="10" strokeLinecap="round" />
        <path d="M 7 -55 Q 56 -88 64 -48 Q 35 -30 7 -55" fill="#69c9a6" />
        <path d="M -48 -20 Q -61 0 -47 23" fill="none" stroke="#ffc2a7" strokeWidth="8" strokeLinecap="round" opacity=".8" />
      </g>
      <ForceVector x={650} y={270} dx={0} dy={135} color={yellow} label="F" />
      <text x="365" y="665" fill={white} fontSize="42">Một quả táo.</text>
    </g>
  </svg>;
}

export function ProjectileMotion({time}: {time: number}) {
  const replay = time >= 4.4;
  const t = Math.min(Math.max(replay ? (time - 4.4) * .45 : time - .5, 0), Math.sqrt(2 * 330 / 120));
  const speeds = [65, 150, 255];
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <text x="120" y="65" fill="#a5b6c9" fontSize="33">{replay ? 'XEM CHẬM · HAI CHUYỂN ĐỘNG CÙNG LÚC' : 'CÙNG ĐỘ CAO · BỎ QUA LỰC CẢN'}</text>
    <path d="M 80 540 H 940" stroke="#5a8c9f" strokeWidth="3" />
    <path d="M 120 210 V 540" stroke="#718799" strokeWidth="2" strokeDasharray="5 10" />
    {speeds.map((speed, i) => {
      const points = Array.from({length: 81}, (_, j) => {const s = t * j / 80; return `${120 + speed * s},${210 + 60 * s * s}`;}).join(' ');
      const color = ['#6a9eae', '#81d0df', cyan][i];
      return <g key={speed}>
        <polyline points={points} fill="none" stroke={color} strokeWidth={i === 2 ? 5 : 3} opacity={.5 + i * .2} />
        <circle cx={120 + speed * t} cy={210 + 60 * t * t} r="15" fill={color} />
        <text x={160 + i * 280} y="640" fill={color} fontSize="38" fontWeight="700">{i === 0 ? 'CHẬM' : i === 1 ? 'NHANH' : 'NHANH HƠN'}</text>
      </g>;
    })}
    <ForceVector x={140} y={170} dx={180} dy={0} color={cyan} label="v" />
    {time > 3 && <text x="430" y="130" fill={yellow} fontSize="38">Cùng lúc rơi xuống.</text>}
  </svg>;
}

const cannonPaths = [0.32, 0.62, Math.sqrt(1 / 1.12)].map(speed => trajectory(speed, 2400));
export function CannonModel({time}: {time: number}) {
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <Earth x={500} y={390} r={180} />
    {cannonPaths.map((states, i) => {
      const n = Math.min(states.length - 1, Math.floor(Math.max(0, time - .3) * .8 / .004));
      const points = states.slice(0, n + 1).map(s => `${500 + s.position.x * 180},${390 - s.position.y * 180}`).join(' ');
      const p = states[n].position;
      const color = ['#628393', '#9eb7c3', cyan][i];
      return <g key={i}><polyline points={points} fill="none" stroke={color} strokeWidth={i === 2 ? 5 : 2.5} />
        <circle cx={500 + p.x * 180} cy={390 - p.y * 180} r={i === 2 ? 10 : 6} fill={color} /></g>;
    })}
    <path d="M 490 210 V 185 H 517" fill="none" stroke={yellow} strokeWidth="9" />
    <text x="80" y="650" fill={white} fontSize="37">Mặt đất cong ra xa bên dưới.</text>
    <text x="80" y="105" fill={cyan} fontSize="34" letterSpacing="3">TỪ CÙNG MỘT ĐIỂM PHÓNG</text>
  </svg>;
}

export function OrbitModel({time, showGravity = true, showVelocity = true}: {time: number; showGravity?: boolean; showVelocity?: boolean}) {
  const state = circularOrbit(time * .32, 1, 1, .65);
  const x = 500 + state.position.x * 260;
  const y = 340 - state.position.y * 260;
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <circle cx="500" cy="340" r="260" fill="none" stroke="#5b94ad" strokeWidth="2" strokeDasharray="5 12" opacity=".4" />
    <Earth x={500} y={340} r={112} />
    <polyline points={Array.from({length: 60}, (_, i) => {const s = circularOrbit(time * .32 - 1.4 + i / 59 * 1.4, 1, 1, .65); return `${500 + s.position.x * 260},${340 - s.position.y * 260}`;}).join(' ')}
      fill="none" stroke={white} strokeWidth="4" opacity=".5" />
    {showGravity && <ForceVector x={x} y={y} dx={-state.position.x * 125} dy={state.position.y * 125} color={yellow} label="F" />}
    {showVelocity && <ForceVector x={x} y={y} dx={state.velocity.x * 145} dy={-state.velocity.y * 145} color={cyan} label="v" />}
    <Moon x={x} y={y} r={35} />
    {showVelocity && <text x="100" y="685" fill={cyan} fontSize="34" fontWeight="700">v · TIẾP TUYẾN</text>}
    {showGravity && <text x="540" y="685" fill={yellow} fontSize="34" fontWeight="700">F · HƯỚNG TÂM</text>}
  </svg>;
}

export function NoForce({time}: {time: number}) {
  const travel = Math.max(0, time - .35) * 82;
  return <svg width="100%" height="100%" viewBox="0 0 1000 720">
    <text x="90" y="65" fill={yellow} fontSize="32" fontWeight="700">GIẢ SỬ: KHÔNG CÓ HỢP LỰC</text>
    <circle cx="560" cy="410" r="240" fill="none" stroke="#5b94ad" strokeWidth="2" strokeDasharray="5 12" opacity=".35" />
    <Earth x={560} y={410} r={118} />
    <line x1="560" y1="170" x2={560 - travel} y2="170" stroke={cyan} strokeWidth="4" />
    <ForceVector x={560 - travel} y={170} dx={-90} dy={0} color={cyan} label="v" />
    <Moon x={560 - travel} y={170} r={34} />
    <text x="180" y="690" fill={white} fontSize="40">Giữ hướng chuyển động lúc đó.</text>
  </svg>;
}
