import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Interactive, Sequence, cancelRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MoonOriginDiagram} from '../components/science/MoonOriginDiagram';
import {MOON_ORIGIN_COLORS as C, clamp01} from '../lib/moonOrigin';
import type {EpisodeTimeline} from '../lib/schemas';
import script from '../../episodes/007-moon-origin/script.json';
import theme from '../../config/visual-theme.json';

void Promise.all([['Regular','400'],['Medium','500'],['Bold','700'],['ExtraBold','800']].map(([name,weight])=>loadFont({family:theme.fontFamily,url:staticFile(`fonts/BeVietnamPro-${name}.ttf`),weight}))).catch(cancelRender);
function Background() {
  return <AbsoluteFill style={{backgroundColor:C.bg}}><svg width={1080} height={1920}>
    {Array.from({length:65},(_,i)=><circle key={i} cx={40+(i*317)%1000} cy={70+(i*593)%1770} r={i%4===0?1.9:1} fill={C.ink} opacity={.1+i%3*.06}/>)}
    <circle cx={540} cy={870} r={465} fill="none" stroke={C.line} opacity={.22}/>
  </svg></AbsoluteFill>;
}
function Scene({id,timeline}:{id:string;timeline:EpisodeTimeline}) {
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const scene=timeline.scenes.find(s=>s.id===id)!;
  const seconds=(frame+scene.startFrame)/fps;
  const phrases=script.segments.filter(p=>p.sceneId===id);
  const phrase=[...phrases].reverse().find(p=>timeline.segments.find(s=>s.id===p.id)!.startSeconds<=seconds)??phrases[0];
  const start=(id:string)=>timeline.segments.find(s=>s.id===id)!.startSeconds;
  const end=(id:string)=>timeline.segments.find(s=>s.id===id)!.endSeconds;
  const formationTime=Math.max(0,seconds-start('n07'));
  const launch=clamp01((seconds-start('n07'))/(end('n08')-start('n07')));
  const accretion=clamp01((seconds-start('n10'))/(end('n11')-start('n10')));
  const accretionStartTime=start('n10')-start('n07');
  const retentionGravity=seconds>=start('n09c');
  const retentionTime=retentionGravity?seconds-start('n09c'):Math.max(0,seconds-start('n09a')-.6);
  const impact=clamp01((seconds-start('n06'))/(end('n06')-start('n06')));
  const largeDiagram=['opening','eject','formation','inherit','ending'].includes(id);
  return <AbsoluteFill>
    <Interactive.Div name="Moon follow-up chapter title" style={{position:'absolute',left:84,top:142,width:915,color:C.ink,fontSize:84,fontWeight:800,lineHeight:1.14,whiteSpace:'pre-line'}}>{scene.title}</Interactive.Div>
    <div style={{position:'absolute',left:0,top:555,width:1080,height:780,scale:largeDiagram?1.28:1,transformOrigin:'50% 50%'}}><MoonOriginDiagram mode={id} time={frame/fps} impact={impact} launch={launch} accretion={accretion} formationTime={formationTime} accretionStartTime={accretionStartTime} retentionGravity={retentionGravity} retentionTime={retentionTime}/></div>
    {id!=='opening'&&<div style={{position:'absolute',left:88,top:1510,width:904,color:id==='evidence'?C.amber:C.cyan,fontSize:44,fontWeight:700,lineHeight:1.25,textAlign:'center',textWrap:'balance'}}>{phrase.displayText}</div>}
    <div style={{position:'absolute',left:88,top:1740,width:904,color:C.muted,fontSize:24,lineHeight:1.45,textAlign:'center',textWrap:'balance'}}>{scene.modelNote}</div>
  </AbsoluteFill>;
}
/** Measured editorial template; spoken captions stay in the timeline/SRT but are not burned in. */
export function MoonOrigin({timeline}:{timeline:EpisodeTimeline}) {
  const shot=(id:string)=>timeline.scenes.find(s=>s.id===id)!;
  return <AbsoluteFill data-video-root style={{fontFamily:theme.fontFamily,color:C.ink}}>
    <Background/>
    <Sequence name="Ai đẩy Mặt Trăng quay?" from={shot('opening').startFrame} durationInFrames={shot('opening').endFrame-shot('opening').startFrame}><Scene id="opening" timeline={timeline}/></Sequence>
    <Sequence name="Trước khi có Mặt Trăng" from={shot('past').startFrame} durationInFrames={shot('past').endFrame-shot('past').startFrame}><Scene id="past" timeline={timeline}/></Sequence>
    <Sequence name="Vật chất bị tung ra" from={shot('eject').startFrame} durationInFrames={shot('eject').endFrame-shot('eject').startFrame}><Scene id="eject" timeline={timeline}/></Sequence>
    <Sequence name="Lực hút giữ vật chất quanh Trái Đất" from={shot('retention').startFrame} durationInFrames={shot('retention').endFrame-shot('retention').startFrame}><Scene id="retention" timeline={timeline}/></Sequence>
    <Sequence name="Vật chất chuyển động rồi tụ lại" from={shot('formation').startFrame} durationInFrames={shot('formation').endFrame-shot('formation').startFrame}><Scene id="formation" timeline={timeline}/></Sequence>
    <Sequence name="Chuyển động được tiếp nối" from={shot('inherit').startFrame} durationInFrames={shot('inherit').endFrame-shot('inherit').startFrame}><Scene id="inherit" timeline={timeline}/></Sequence>
    <Sequence name="Giả sử không có lực" from={shot('straight').startFrame} durationInFrames={shot('straight').endFrame-shot('straight').startFrame}><Scene id="straight" timeline={timeline}/></Sequence>
    <Sequence name="Lực hút đổi hướng" from={shot('curve').startFrame} durationInFrames={shot('curve').endFrame-shot('curve').startFrame}><Scene id="curve" timeline={timeline}/></Sequence>
    <Sequence name="Hai trường hợp cùng điểm đầu" from={shot('compare').startFrame} durationInFrames={shot('compare').endFrame-shot('compare').startFrame}><Scene id="compare" timeline={timeline}/></Sequence>
    <Sequence name="Dấu vết trong đá" from={shot('evidence').startFrame} durationInFrames={shot('evidence').endFrame-shot('evidence').startFrame}><Scene id="evidence" timeline={timeline}/></Sequence>
    <Sequence name="Chuyển động và lực hút" from={shot('ending').startFrame} durationInFrames={shot('ending').endFrame-shot('ending').startFrame}><Scene id="ending" timeline={timeline}/></Sequence>
    <Audio name="Local VieNeu Trúc Ly measured narration" src={staticFile(timeline.audioPath)}/>
  </AbsoluteFill>;
}
export const MoonOriginCover=()=> <AbsoluteFill style={{fontFamily:theme.fontFamily,color:C.ink}}>
  <Background/>
  <Interactive.Div name="Moon origin cover question" style={{position:'absolute',left:84,top:140,width:910,fontSize:108,lineHeight:1.12,fontWeight:800}}>AI ĐẨY<br/>MẶT TRĂNG<br/><span style={{color:C.amber}}>QUAY?</span></Interactive.Div>
  <div style={{position:'absolute',top:770,width:1080,height:780,scale:1.2,transformOrigin:'50% 50%'}}><MoonOriginDiagram mode="formation" time={0} formationTime={8} launch={1} accretion={.88}/></div>
  <div style={{position:'absolute',left:88,top:1740,width:904,color:C.cyan,fontSize:35,textAlign:'center'}}>Từ cú va chạm đến chuyển động quỹ đạo</div>
</AbsoluteFill>;
