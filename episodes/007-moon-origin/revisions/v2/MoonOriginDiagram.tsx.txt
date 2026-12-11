import type {ReactNode} from 'react';
import {MOON_ORIGIN_COLORS as C, clamp01, formationMoon, formationParticle, releasedDebris, mix, orbitComparison, orbitPoint, smooth01} from '../../lib/moonOrigin';

type PlanetProps={x:number;y:number;r:number;id:string;hot?:boolean;moon?:boolean;opacity?:number};
function Planet({x,y,r,id,hot=false,moon=false,opacity=1}:PlanetProps) {
  return <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <defs>
      <radialGradient id={`${id}-surface`} cx="30%" cy="27%" r="80%">
        <stop offset="0" stopColor={hot?'#ffdf9e':moon?'#fff3d6':'#65c6db'}/>
        <stop offset=".46" stopColor={hot?'#c95736':moon?'#aca5a0':'#23718c'}/>
        <stop offset="1" stopColor={hot?'#331d2d':moon?'#252b3c':'#091829'}/>
      </radialGradient>
      <clipPath id={`${id}-clip`}><circle r={r}/></clipPath>
    </defs>
    {!moon&&<circle r={r+10} fill="none" stroke={hot?C.hot:C.cyan} strokeWidth={2} opacity={.32}/>}
    <circle r={r} fill={`url(#${id}-surface)`}/>
    <g clipPath={`url(#${id}-clip)`}>
      {hot?Array.from({length:7},(_,i)=><path key={i} d={`M ${-r} ${-r*.7+i*r*.24} Q ${-r*.3} ${-r+i*r*.3} ${r*.2} ${-r*.4+i*r*.22} T ${r} ${-r*.6+i*r*.25}`} fill="none" stroke={i%2?'#ffb660':'#ff7951'} opacity={.38} strokeWidth={r*.04}/>):moon?Array.from({length:9},(_,i)=><circle key={i} cx={Math.sin(i*4.2)*r*.7} cy={Math.cos(i*2.7)*r*.65} r={r*(.07+i%3*.035)} fill="#333747" opacity={.26} stroke="#fff5dc" strokeWidth={r*.014}/>):<>
        <path d={`M ${-r*.8} ${-r*.5} l ${r*.47} ${-r*.15} ${r*.32} ${r*.23} ${-r*.1} ${r*.28} ${-r*.3} ${r*.15} ${r*.07} ${r*.4} ${-r*.28} ${r*.15} ${-r*.1} ${-r*.42} ${-r*.23} ${-r*.1} Z`} fill="#77a798" opacity={.75}/>
        <path d={`M ${r*.25} ${-r*.8} l ${r*.5} ${r*.2} ${r*.25} ${r*.55} ${-r*.3} ${r*.15} ${-r*.26} ${-r*.25} ${-r*.2} ${r*.45} ${-r*.2} ${-r*.1} ${r*.13} ${-r*.55} Z`} fill="#93b29b" opacity={.62}/>
      </>}
    </g>
    <circle r={r} fill="none" stroke={moon?'#f7e6c3':hot?'#ffb676':'#9be9ed'} strokeWidth={1.5} opacity={.35}/>
  </g>;
}
function Arrow({x,y,dx,dy,color,width=5}:{x:number;y:number;dx:number;dy:number;color:string;width?:number}) {
  const a=Math.atan2(dy,dx),length=Math.hypot(dx,dy),head=15;
  if(length<1)return null;
  return <g stroke={color} strokeWidth={width} fill="none" strokeLinecap="round"><path d={`M ${x} ${y} l ${dx} ${dy}`}/><path d={`M ${x+dx-head*Math.cos(a-.5)} ${y+dy-head*Math.sin(a-.5)} L ${x+dx} ${y+dy} L ${x+dx-head*Math.cos(a+.5)} ${y+dy-head*Math.sin(a+.5)}`}/></g>;
}
function Label({x,y,children,color=C.muted,size=30}:{x:number;y:number;children:ReactNode;color?:string;size?:number}) {
  return <text x={x} y={y} fill={color} fontSize={size} fontWeight={600} textAnchor="middle">{children}</text>;
}
function Orbit({angle=0,arrows=false,modern=true,id='orbit'}:{angle?:number;arrows?:boolean;modern?:boolean;id?:string}) {
  const p=orbitPoint(angle);
  return <>
    <circle cx={540} cy={420} r={290} fill="none" stroke={C.line} strokeWidth={2}/>
    <Planet x={540} y={420} r={126} id={`${id}-earth`} hot={!modern}/>
    {id!=='ending'&&<Label x={540} y={605}>Trái Đất</Label>}
    <Planet x={p.x} y={p.y} r={43} id={`${id}-moon`} moon/>
    {arrows&&<><Arrow x={p.x+p.vx*50} y={p.y+p.vy*50} dx={p.vx*100} dy={p.vy*100} color={C.cyan}/><Arrow x={p.x+p.fx*50} y={p.y+p.fy*50} dx={p.fx*100} dy={p.fy*100} color={C.amber}/></>}
  </>;
}
function CurveScene({time}:{time:number}) {
  const angle=Math.min(time*.22,Math.PI*1.75),p=orbitPoint(angle);
  const path=Array.from({length:100},(_,i)=>{const q=orbitPoint(angle*i/99);return `${i?'L':'M'}${q.x},${q.y}`;}).join(' ');
  return <>
    <path d="M 540 130 H 948" stroke={C.muted} opacity={.42} strokeWidth={3} strokeDasharray="9 12"/>
    <Label x={795} y={100} size={24}>Hướng thẳng nếu không có lực</Label>
    <circle cx={540} cy={420} r={290} fill="none" stroke={C.line} strokeWidth={2}/>
    <path d={path} stroke={C.cyan} strokeWidth={6} fill="none"/>
    <Planet x={540} y={420} r={126} id="curve-earth"/>
    <Label x={540} y={605}>Trái Đất</Label>
    <Planet x={p.x} y={p.y} r={40} id="curve-moon" moon/>
    <Arrow x={p.x+p.fx*46} y={p.y+p.fy*46} dx={p.fx*120} dy={p.fy*120} color={C.amber}/>
    <Arrow x={p.x+p.vx*46} y={p.y+p.vy*46} dx={p.vx*100} dy={p.vy*100} color={C.cyan}/>
    <circle cx={540} cy={130} r={6} fill={C.ink}/>
    <Label x={300} y={755} color={C.cyan} size={27}>Xanh: hướng đang đi</Label>
    <Label x={770} y={755} color={C.amber} size={27}>Vàng: lực hút vào</Label>
  </>;
}
function Comparison({time}:{time:number}) {
  // Two complete, equally sized panels: identical t, r and v0 in both branches.
  const t=Math.min(Math.max(0,time-.6),9);
  return <>{[false,true].map((gravity,i)=>{
    const cy=gravity?650:285,p=orbitComparison(t,gravity,135,.24),cx=380;
    const pts=Array.from({length:81},(_,j)=>{const q=orbitComparison(t*j/80,gravity,135,.24);return `${j?'L':'M'}${cx+q.x},${cy+q.y}`;}).join(' ');
    return <g key={String(gravity)}>
      <rect x={95} y={i?420:58} width={880} height={330} rx={25} fill="#101d32" stroke={C.line}/>
      <Label x={540} y={i?462:100} size={29} color={gravity?C.amber:C.muted}>{gravity?'CÓ LỰC HÚT':'GIẢ SỬ KHÔNG CÓ LỰC NÀO'}</Label>
      <Planet x={cx} y={cy} r={62} id={`compare-${i}-earth`}/>
      <path d={pts} fill="none" stroke={C.cyan} strokeWidth={4}/>
      <circle cx={cx} cy={cy-135} r={5} fill={C.ink}/>
      <Planet x={cx+p.x} y={cy+p.y} r={23} moon id={`compare-${i}-moon`}/>
      {gravity&&<Arrow x={cx+p.x-p.x*.21} y={cy+p.y-p.y*.21} dx={-p.x*.43} dy={-p.y*.43} color={C.amber} width={4}/>}
      <Label x={790} y={i?650:300} color={C.cyan} size={32}>{gravity?'ĐI CONG':'ĐI THẲNG'}</Label>
    </g>;
  })}</>;
}
function Retention({gravity,time}:{gravity:boolean;time:number}) {
  return <>
    <Label x={540} y={70} color={gravity?C.amber:C.hot} size={30}>{gravity?'CÓ LỰC HÚT CỦA TRÁI ĐẤT':'GIẢ SỬ KHÔNG CÓ LỰC HÚT'}</Label>
    <Planet x={540} y={420} r={145} id="retention-earth" hot/>
    <defs><clipPath id="retention-motion-clip"><rect x={70} y={120} width={940} height={590}/></clipPath></defs>
    <g clipPath="url(#retention-motion-clip)">{Array.from({length:10},(_,i)=>{
      const initial=releasedDebris(i,0,false),p=releasedDebris(i,time,gravity);
      const pts=Array.from({length:35},(_,j)=>{const q=releasedDebris(i,time*j/34,gravity);return `${j?'L':'M'}${q.x},${q.y}`;}).join(' ');
      return <g key={i}>
        <path d={pts} stroke={gravity?C.cyan:C.hot} opacity={.45} strokeWidth={2.5} fill="none"/>
        <circle cx={initial.x} cy={initial.y} r={3} fill={C.muted}/>
        <circle cx={p.x} cy={p.y} r={7+i%3} fill={gravity?C.amber:C.hot}/>
        {gravity&&i%3===0&&<Arrow x={p.x+p.fx*15} y={p.y+p.fy*15} dx={p.fx*65} dy={p.fy*65} color={C.amber} width={3}/>}
      </g>;
    })}</g>
    <Label x={540} y={755} color={gravity?C.cyan:C.hot} size={29}>{gravity?'Lực hút làm đường đi cong quanh Trái Đất':'Các mảnh tiếp tục bay thẳng, xa dần'}</Label>
  </>;
}
export type MoonDiagramProps={mode:string;time:number;launch?:number;accretion?:number;impact?:number;formationTime?:number;accretionStartTime?:number;retentionGravity?:boolean;retentionTime?:number};
export function MoonOriginDiagram({mode,time,launch=1,accretion=0,impact=0,formationTime=0,accretionStartTime=8,retentionGravity=false,retentionTime=0}:MoonDiagramProps) {
  let content:ReactNode;
  if(mode==='past') {
    const p=smooth01(impact);
    content=<><Label x={540} y={100} color={C.amber} size={35}>KHOẢNG 4,5 TỈ NĂM TRƯỚC</Label><Planet x={540} y={420} r={145} id="past-earth" hot/>
      <path d="M 950 120 L 667 328" stroke={C.hot} strokeWidth={3} strokeDasharray="10 13"/>
      <Planet x={mix(950,667,p)} y={mix(120,328,p)} r={70} id="theia" hot/>
      <Label x={790} y={207} size={26} color={C.hot}>Thiên thể cỡ Sao Hỏa</Label><Label x={540} y={650}>Trái Đất non trẻ</Label></>;
  } else if(mode==='retention') content=<Retention gravity={retentionGravity} time={retentionTime}/>;
  else if(['eject','formation','inherit'].includes(mode)) {
    const grown=smooth01((accretion-.15)/.85),moon=formationMoon(formationTime);
    content=<>
      {[270,305,330].map(r=><circle key={r} cx={540} cy={420} r={r} fill="none" stroke={C.hot} opacity={.16*clamp01(launch)} strokeWidth={1.5} strokeDasharray="5 10"/>)}
      {Array.from({length:82},(_,i)=>{const p=formationParticle(i,formationTime,launch,accretion,accretionStartTime);return <circle key={i} cx={p.x} cy={p.y} r={p.size} fill={i%3?C.amber:C.hot} opacity={p.opacity}/>;})}
      <Planet x={540} y={420} r={145} id="formation-earth" hot/>
      <circle cx={670} cy={328} r={80+80*clamp01(launch)} fill={C.amber} opacity={.45*(1-clamp01(launch))}/>
      {grown>0&&<Planet x={moon.x} y={moon.y} r={5+43*grown} id="forming-moon" hot={accretion<.96} moon={accretion>=.96} opacity={grown}/>}
      {accretion>.8&&<Arrow x={moon.x+Math.cos(formationTime*.28+.65)*60} y={moon.y+Math.sin(formationTime*.28+.65)*60} dx={Math.cos(formationTime*.28+.65)*105} dy={Math.sin(formationTime*.28+.65)*105} color={C.cyan}/>}
      <Label x={540} y={55} color={C.amber}>{accretion>.85?'Mặt Trăng tiếp nối chuyển động':'Vật chất đã chuyển động quanh Trái Đất'}</Label>

    </>;
  } else if(mode==='straight') {
    const t=Math.max(0,time-1.6),x=540+Math.min(395,t*39);
    content=<><Planet x={540} y={420} r={126} id="straight-earth"/><circle cx={540} cy={420} r={290} fill="none" stroke={C.line} strokeWidth={2}/>
      <path d="M 540 130 H 950" fill="none" stroke={C.cyan} strokeDasharray="10 10" strokeWidth={4}/>
      <Planet x={x} y={130} r={40} id="straight-moon" moon/><Arrow x={x-100} y={130} dx={65} dy={0} color={C.cyan}/>
      <Label x={540} y={690} color={C.cyan} size={33}>Giữ hướng chuyển động đang có</Label><Label x={540} y={750} size={26}>GIẢ SỬ: bỏ tất cả lực tác dụng</Label></>;
  } else if(mode==='curve') content=<CurveScene time={time}/>;
  else if(mode==='compare') content=<Comparison time={time}/>;
  else if(mode==='evidence') content=<>
    {[295,785].map((x,i)=><g key={x}><path d={`M ${x-110} 400 l 37 -100 115 -28 80 73 -12 130 -110 48 -100 -61 Z`} fill={i?'#bbb4a8':'#9daea8'} stroke="#ded8c9" strokeWidth={3}/><path d={`M ${x-73} 300 l 60 120 135 -75 M ${x-13} 420 l -17 130`} fill="none" stroke="#263a53" strokeWidth={7} opacity={.35}/><Label x={x} y={640} color={C.ink}>{i?'ĐÁ MẶT TRĂNG':'ĐÁ TRÁI ĐẤT'}</Label></g>)}
    <Label x={540} y={185} color={C.amber} size={37}>THÀNH PHẦN CÓ NHIỀU ĐIỂM GIỐNG</Label><Label x={540} y={450} color={C.cyan} size={70}>↔</Label><Label x={540} y={740} size={27}>Một nhóm bằng chứng ủng hộ nguồn gốc va chạm</Label>
  </>;
  else content=<><Orbit angle={time*.22+.4} arrows={mode==='ending'} id={mode}/>{mode!=='ending'&&<Label x={540} y={750} color={C.cyan} size={31}>Quay quanh Trái Đất</Label>}</>;
  return <svg width={1080} height={780} viewBox="0 0 1080 780">{content}</svg>;
}
