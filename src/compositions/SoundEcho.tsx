import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Interactive, Sequence, cancelRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SoundStage3D} from '../components/science/SoundStage3D';
import {PhraseCaptions} from '../components/captions/PhraseCaptions';
import {soundColors as C} from '../lib/sound';
import type {EpisodeTimeline} from '../lib/schemas';
import script from '../../episodes/006-sound-echo/script.json';
import demos from '../../episodes/006-sound-echo/sound-demos.json';
import theme from '../../config/visual-theme.json';

void Promise.all([['Regular','400'],['Medium','500'],['Bold','700'],['ExtraBold','800']].map(([name,weight])=>loadFont({family:theme.fontFamily,url:staticFile(`fonts/BeVietnamPro-${name}.ttf`),weight}))).catch(cancelRender);
const chapters=['Câu hỏi','Nguồn âm','Sóng âm','Phản xạ','Tiếng vang','Âm dội','Tiêu âm','Năng lượng','Nghe lại','Lời giải'];
type SceneProps={scene:EpisodeTimeline['scenes'][number];timeline:EpisodeTimeline;index:number};
function SoundScene({scene,timeline,index}:SceneProps) {
  const frame=useCurrentFrame();const {fps}=useVideoConfig();
  const absoluteFrame=scene.startFrame+frame;const seconds=absoluteFrame/fps;
  const phrases=script.segments.filter(s=>s.sceneId===scene.id);
  const activeIndex=phrases.findIndex(p=>{const s=timeline.segments.find(s=>s.id===p.id)!;return seconds<s.endSeconds;});
  // Include each measured phrase's intentional following hold in that phrase's visual state.
  let step=Math.max(0,phrases.length-1);
  for(let i=0;i<phrases.length;i++) {
    const next=phrases[i+1];if(!next||seconds<timeline.segments.find(s=>s.id===next.id)!.startSeconds){step=i;break;}
  }
  const phrase=phrases[step];
  const demo=demos.events.find(d=>absoluteFrame>=d.startFrame&&absoluteFrame<d.startFrame+d.durationFrames);
  const demoTime=demo?(absoluteFrame-demo.startFrame)/fps:undefined;
  const variant=demo?.variant as keyof typeof demos.envelopes|undefined;
  const treated=scene.id==='opening'?step>=3:scene.id==='compare'?step>=1:scene.id==='treatment'?step>=1:['absorption','ending'].includes(scene.id);
  const waveform=variant?demos.envelopes[variant]:null;
  return <AbsoluteFill style={{background:C.bg}}>
    <div style={{position:'absolute',left:88,top:118,color:C.muted,fontSize:23,letterSpacing:3}}>GIẢI MÃ QUANH TA <span style={{color:C.teal}}> / ÂM THANH</span></div>
    <div style={{position:'absolute',left:88,top:176,color:C.teal,fontSize:25,letterSpacing:1}}>{String(index+1).padStart(2,'0')} · {chapters[index]}</div>
    <Interactive.Div name="Sound chapter title" style={{position:'absolute',left:84,top:235,width:910,color:C.ink,fontWeight:800,fontSize:82,lineHeight:1.14,whiteSpace:'pre-line',opacity:interpolate(frame,[0,8],[.7,1],{extrapolateRight:'clamp'})}}>{scene.title}</Interactive.Div>
    <div style={{position:'absolute',left:0,top:400}}><SoundStage3D mode={scene.id} step={step} time={frame/fps} treated={treated} demoTime={demoTime}/></div>
    {scene.id==='reflection'&&<div style={{position:'absolute',left:90,top:460,display:'flex',gap:50,fontSize:29}}><span style={{color:C.teal}}>● Trực tiếp</span><span style={{color:C.orange}}>● Phản xạ</span></div>}
    {waveform?<div style={{position:'absolute',left:90,top:1225,width:880,height:95}}>
      <svg width={880} height={65} viewBox="0 0 880 65">{waveform.map((v,i)=><rect key={i} x={i*4.8} y={32-v*140} width={3} height={Math.max(2,v*280)} fill={i/180<Math.min(1,(demoTime??0)/2.45)?(treated?C.teal:C.orange):C.line}/>)}</svg>
      <div style={{fontSize:24,color:treated?C.teal:C.orange,letterSpacing:1}}>ĐANG NGHE · {variant==='echo'?'TIẾNG LẶP':treated?'THÊM VẬT LIỆU HẤP THỤ':'PHÒNG TRỐNG'}</div>
    </div>:<div style={{position:'absolute',left:90,top:1242,width:880,color:treated?C.green:C.teal,fontWeight:700,fontSize:36,lineHeight:1.3}}>{phrase?.displayText}</div>}
    <div style={{position:'absolute',left:90,top:1325,width:880,color:C.muted,fontSize:22,lineHeight:1.3}}>{scene.modelNote}</div>
    {activeIndex===-1&&scene.id==='ending'&&<div style={{position:'absolute',left:90,top:1740,color:C.muted,fontSize:23}}>Sóng âm → phản xạ → hấp thụ</div>}
  </AbsoluteFill>;
}
function Progress({duration}:{duration:number}) {
  const frame=useCurrentFrame();return <div style={{position:'absolute',left:88,right:110,top:1660,height:4,background:C.line}}><div style={{width:`${100*frame/Math.max(1,duration-1)}%`,height:4,background:C.teal}}/></div>;
}
/** Measured file-driven scenes and captions are intentionally controlled as an episode template. */
export const SoundEcho=({timeline}:{timeline:EpisodeTimeline})=><AbsoluteFill style={{fontFamily:theme.fontFamily,background:C.bg}}>
  {timeline.scenes.map((scene,index)=><Sequence key={scene.id} name={scene.title.replace('\n',' ')} from={scene.startFrame} durationInFrames={scene.endFrame-scene.startFrame}><SoundScene scene={scene} timeline={timeline} index={index}/></Sequence>)}
  <PhraseCaptions captions={timeline.captions}/><Progress duration={timeline.durationInFrames}/>
  <Audio name="Measured Vietnamese sound narration" src={staticFile(timeline.audioPath)}/>
  {demos.events.map((event,i)=><Audio key={`${event.afterSegment}-${i}`} name={`Recorded clap ${event.variant}`} from={event.startFrame} durationInFrames={event.durationFrames} src={staticFile(`episodes/006-sound-echo/demos/recorded-${event.variant}.wav`)}/>)}
</AbsoluteFill>;
export const SoundEchoCover=()=> <AbsoluteFill style={{fontFamily:theme.fontFamily,background:C.bg,color:C.ink}}>
  <div style={{position:'absolute',left:88,top:140,fontSize:25,color:C.teal,letterSpacing:3}}>GIẢI MÃ QUANH TA</div>
  <Interactive.Div name="Sound cover title" style={{position:'absolute',left:84,top:280,width:910,fontSize:98,lineHeight:1.13,fontWeight:800}}>SAO PHÒNG<br/>TRỐNG LẠI<br/><span style={{color:C.orange}}>VANG?</span></Interactive.Div>
  <div style={{position:'absolute',left:0,top:690}}><SoundStage3D mode="reflection" step={2} time={1.6} treated={false}/></div>
  <div style={{position:'absolute',left:90,top:1635,fontSize:34,color:C.teal}}>Sóng âm · Tiếng vang · Tiêu âm</div>
</AbsoluteFill>;
