import {soundColors as C, particlePosition, pathPoint, soundPaths} from '../../lib/sound';

type Props = {mode: string; step: number; time: number; demoTime?: number; treated?: boolean};
const txt = {fill: C.ink, fontSize: 28, fontWeight: 600};
function Speaker({x=190,y=440,time=0}: {x?:number;y?:number;time?:number}) {
  const shift=4*Math.sin(time*2*Math.PI*.65);
  return <g transform={`translate(${x},${y})`}><rect x={-35} y={-70} width={70} height={140} rx={12} fill="#284c50" stroke={C.teal} strokeWidth={3}/><circle cy={-40} r={12} fill="#0a2428" stroke={C.teal}/><ellipse cx={shift} cy={18} rx={26} ry={38} fill="#102e33" stroke={C.teal} strokeWidth={5}/><ellipse cx={shift} cy={18} rx={9} ry={13} fill={C.teal}/></g>;
}
function Ear({x=660,y=440}: {x?:number;y?:number}) {
  return <g transform={`translate(${x},${y})`}><circle r={47} fill="#f5dfc2"/><path d="M-12 20 C-37-5-13-44 14-25 C37-11 17 6 10 12 C4 17 17 34-2 35" fill="none" stroke="#705449" strokeWidth={6} strokeLinecap="round"/><path d="M-10 6 C-24-7 1-24 11-9" fill="none" stroke="#705449" strokeWidth={5}/></g>;
}
function TravelingRay({points,time,color,opacity=1,delay=0}: {points: readonly (readonly [number,number])[];time:number;color:string;opacity?:number;delay?:number}) {
  const length=points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
  const elapsed=((time-delay)%8+8)%8;
  const fraction=elapsed*260/length;
  const p=pathPoint(points,fraction);
  return <g opacity={opacity}><polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={5} strokeDasharray="8 12" opacity={.55}/><circle cx={p[0]} cy={p[1]} r={10} fill={color} opacity={fraction>1?0:1}/></g>;
}
function Room({treated=false,time=0,rays=false,multiple=false,demoTime}: {treated?:boolean;time?:number;rays?:boolean;multiple?:boolean;demoTime?:number}) {
  const active=demoTime!==undefined&&demoTime>=0&&demoTime<2.4;
  return <g>
    <path d="M90 170H810V665L835 690V145H90Z" fill="#345357"/>
    <rect x={90} y={170} width={720} height={495} rx={8} fill="#1b3c40" stroke="#c7d8cc" strokeWidth={9}/>
    {Array.from({length:9},(_,i)=><line key={i} x1={95+i*80} x2={95+i*80} y1={180} y2={655} stroke="#2b4a4d" strokeWidth={1}/>)}
    {Array.from({length:6},(_,i)=><line key={i} x1={100} x2={800} y1={180+i*80} y2={180+i*80} stroke="#2b4a4d" strokeWidth={1}/>)}
    <rect x={310} y={161} width={240} height={18} fill="#6f9699"/>
    {treated&&<g><rect x={280} y={340} width={325} height={250} rx={35} fill="#9d7756" opacity={.55}/>{Array.from({length:16},(_,i)=><line key={i} x1={290+i*20} x2={290+i*20} y1={365} y2={570} stroke="#d0ae7c" opacity={.26}/>)}<path d="M290 185 Q315 235 340 185 Q365 235 390 185 Q415 235 440 185 Q465 235 490 185 Q515 235 540 185 Q565 235 590 185" fill={C.green} stroke="#589b75" strokeWidth={3}/><rect x={120} y={540} width={100} height={90} rx={18} fill="#7db391"/><rect x={128} y={550} width={84} height={54} rx={12} fill="#a6d6b1"/></g>}
    {active&&<g clipPath="url(#soundRoomClip)">{Array.from({length:4},(_,i)=>{const r=(demoTime*380+i*70)%760;return <circle key={i} cx={240} cy={440} r={r} fill="none" stroke={treated?C.teal:C.orange} strokeWidth={3} opacity={Math.max(0,1-r/760)*(treated?.3:.7)}/>;})}</g>}
    {rays&&<><TravelingRay points={soundPaths.direct} time={time} color={C.teal}/><TravelingRay points={soundPaths.reflected} time={time} color={C.orange} opacity={treated?.25:1}/>{multiple&&<><TravelingRay points={soundPaths.lower} time={time} color={C.orange} delay={0} opacity={treated?.12:.65}/><TravelingRay points={soundPaths.multiple} time={time} color={C.orange} delay={0} opacity={treated?.08:.45}/></>}</>}
    <Speaker time={time}/><Ear/>
    <text x={190} y={740} textAnchor="middle" {...txt} fill={C.teal}>Nguồn âm</text><text x={660} y={740} textAnchor="middle" {...txt}>Tai người nghe</text>
    {treated&&<text x={450} y={285} textAnchor="middle" {...txt} fill={C.green}>Rèm dày + thảm</text>}
  </g>;
}
function Particles({time,track=false}: {time:number;track?:boolean}) {
  const eq=424;const pos=particlePosition(eq,time,16,180);
  const compression=180+180*((.25+.65*time)%1);
  const rarefaction=compression+90;
  return <g><Speaker x={65} y={420} time={time}/>
    <rect x={135} y={230} width={680} height={380} rx={24} fill="#123338" stroke={C.line}/>
    {Array.from({length:26},(_,i)=>Array.from({length:8},(_,j)=>{const x=160+i*24;const isTracked=i===11&&j===4;return <circle key={`${i}-${j}`} cx={particlePosition(x,time,16,180)} cy={275+j*40} r={isTracked?11:5} fill={isTracked?C.yellow:C.teal} opacity={isTracked?1:.7}/>;}))}
    <path d="M170 180H760M740 165L760 180L740 195" fill="none" stroke={C.teal} strokeWidth={5}/><text x={460} y={145} textAnchor="middle" {...txt} fill={C.teal}>Sóng lan truyền →</text>
    {track?<g><line x1={eq} x2={eq} y1={655} y2={745} stroke={C.muted} strokeDasharray="6 8"/><line x1={eq-55} x2={eq+55} y1={700} y2={700} stroke={C.yellow} strokeWidth={3}/><circle cx={pos} cy={700} r={17} fill={C.yellow}/><text x={450} y={800} textAnchor="middle" {...txt}>Một hạt chỉ rung quanh dấu mốc</text><line x1={424} y1={435} x2={pos} y2={670} stroke={C.yellow} opacity={.4}/></g>:<><line x1={compression} x2={compression} y1={600} y2={650} stroke={C.teal}/><line x1={rarefaction} x2={rarefaction} y1={600} y2={700} stroke={C.teal}/><text x={compression-50} y={680} textAnchor="middle" {...txt} fill={C.teal}>Vùng nén</text><text x={rarefaction+75} y={735} textAnchor="middle" {...txt} fill={C.teal}>Vùng dãn</text><text x={450} y={790} textAnchor="middle" {...txt}>Không khí nén – dãn liên tiếp</text></>}
  </g>;
}
function Porous({time,step}: {time:number;step:number}) {
  return <g><rect x={350} y={150} width={370} height={540} rx={24} fill="#203e35" stroke={C.green} strokeWidth={3}/>
    {Array.from({length:12},(_,i)=><path key={i} d={`M${365+i*29} 170 Q${415+i*23} 295 ${360+i*29} 420 T${375+i*27} 670`} stroke={C.green} strokeWidth={9} fill="none" opacity={.42}/>)}
    {Array.from({length:19},(_,i)=>Array.from({length:6},(_,j)=>{const x=120+i*29;const a=x<350?9:9*Math.exp(-(x-350)/100);return <circle key={`${i}-${j}`} cx={particlePosition(x,time,a,145)} cy={230+j*65} r={4.5} fill={x<350?C.teal:C.yellow} opacity={x<350?.8:.55}/>;}))}
    <path d="M90 110H310M290 95L310 110L290 125" stroke={C.teal} fill="none" strokeWidth={5}/><text x={200} y={75} textAnchor="middle" {...txt} fill={C.teal}>Âm tới</text>
    <path d="M310 720H150M170 705L150 720L170 735" stroke={C.orange} fill="none" strokeWidth={3}/><text x={240} y={775} textAnchor="middle" {...txt} fill={C.orange}>Còn phản xạ</text>
    {step>=2&&<g><text x={535} y={775} textAnchor="middle" {...txt} fill={C.yellow}>Một phần năng lượng</text><text x={535} y={815} textAnchor="middle" {...txt} fill={C.yellow}>→ nhiệt rất nhỏ</text></g>}
    <text x={535} y={110} textAnchor="middle" {...txt} fill={C.green}>Cấu trúc sợi / lỗ rỗng</text>
  </g>;
}
export function SoundDiagram({mode,step,time,demoTime,treated=false}: Props) {
  return <svg width={900} height={850} viewBox="0 0 900 850" style={{overflow:'hidden'}}>
    <defs><clipPath id="soundRoomClip"><rect x={95} y={175} width={710} height={485}/></clipPath></defs>
    {mode==='source'||mode==='particles'?<Particles time={time} track={mode==='particles'}/>:mode==='absorption'?<Porous time={time} step={step}/>:mode==='echo'?<g>
      <path d="M710 180L795 130L840 200L785 280L835 380L770 480L825 610L715 680Z" fill="#7c7468"/>
      <Speaker x={150} y={440} time={time}/><Ear x={250} y={560}/><TravelingRay points={[[190,420],[710,350],[275,535]]} time={time} color={C.orange}/>
      <text x={735} y={750} textAnchor="middle" {...txt}>Vách ở xa</text><text x={280} y={750} textAnchor="middle" {...txt} fill={C.orange}>Tiếng lặp đến muộn</text>
      <text x={450} y={90} textAnchor="middle" {...txt} fill={C.yellow}>Âm gốc … rồi tiếng vang</text>
    </g>:<Room treated={treated} time={time} demoTime={demoTime} rays={['reflection','reverb','treatment','ending'].includes(mode)} multiple={mode!=='reflection'}/>}
  </svg>;
}
