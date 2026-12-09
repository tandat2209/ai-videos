import {loadFont} from '@remotion/fonts';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Interactive, Sequence, cancelRender, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import type {EpisodeTimeline} from '../lib/schemas';
import {Background} from '../components/motion/Background';
import {PhraseCaptions} from '../components/captions/PhraseCaptions';
import {CannonModel, FallingApple, HookDiagram, NoForce, OrbitModel, ProjectileMotion} from '../components/science/Diagrams';
import {EarthMoon3D} from '../components/science/EarthMoon3D';
import theme from '../../config/visual-theme.json';
import channel from '../../config/channel.json';

void Promise.all([['Regular', '400'], ['Medium', '500'], ['Bold', '700'], ['ExtraBold', '800']].map(([name, weight]) =>
  loadFont({family: theme.fontFamily, url: staticFile(`fonts/BeVietnamPro-${name}.ttf`), weight}))).catch(cancelRender);

export type MoonOrbitProps = {timeline: EpisodeTimeline};

function HookTitle({timeline}: MoonOrbitProps) {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const first = timeline.segments[0];
  const beat = Math.round((first.endSeconds - first.startSeconds) * fps * .47);
  const secondBeat = frame >= beat;
  const localFrame = secondBeat ? frame - beat : frame;
  const horizontal = width > height;
  return <Interactive.Div name="Hook two-beat title" data-safe-text="headline" style={{position: 'absolute',
    left: horizontal ? 120 : 86, top: horizontal ? 235 : 270, width: horizontal ? 750 : 884,
    height: horizontal ? 360 : 285, fontSize: horizontal ? 94 : 112, fontWeight: 800, lineHeight: 1.12,
    letterSpacing: -4, whiteSpace: 'pre-line', color: secondBeat ? theme.white : theme.yellow,
    translate: `${interpolate(localFrame, [0, 7], [16, 0], {extrapolateRight: 'clamp'})}px 0px`}}>
    {secondBeat ? 'SAO CHƯA\nCHẠM ĐẤT?' : 'VẪN RƠI.'}
  </Interactive.Div>;
}

function SceneVisual({scene, timeline}: {scene: EpisodeTimeline['scenes'][number]; timeline: EpisodeTimeline}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const gravityStart = timeline.segments.find(s => s.id === 's11')?.startSeconds ?? 0;
  switch (scene.kind) {
    case 'hook': return <HookDiagram time={time} />;
    case 'apple': return <FallingApple time={time} />;
    case 'projectile': return <ProjectileMotion time={time} />;
    case 'cannon': return <CannonModel time={time} />;
    case 'vectors': return <OrbitModel time={time} showGravity={(frame + scene.startFrame) / fps >= gravityStart} />;
    case 'escape': return <NoForce time={time} />;
    case 'conclusion': return <EarthMoon3D />;
  }
}

function Scene({scene, timeline}: {scene: EpisodeTimeline['scenes'][number]; timeline: EpisodeTimeline}) {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const horizontal = width > height;
  const index = timeline.scenes.findIndex(s => s.id === scene.id);
  return <AbsoluteFill style={{opacity: interpolate(frame, [0, 9], [scene.kind === 'hook' ? 1 : .4, 1], {extrapolateRight: 'clamp'})}}>
    <Interactive.Div name="Chapter label" style={{position: 'absolute', top: horizontal ? 90 : 174,
      left: horizontal ? 120 : 86, fontSize: 25, color: theme.muted, letterSpacing: 4, fontWeight: 500}}>
      {String(index + 1).padStart(2, '0')} / {scene.kind === 'hook' ? 'MẶT TRĂNG' : 'CHUYỂN ĐỘNG QUỸ ĐẠO'}
    </Interactive.Div>
    {scene.kind === 'hook' ? <HookTitle timeline={timeline} /> : <Interactive.Div name="Scene headline" data-safe-text="headline" style={{position: 'absolute',
      left: horizontal ? 120 : 86, top: horizontal ? 235 : 270, width: horizontal ? 750 : 884,
      height: horizontal ? 360 : 285, fontSize: horizontal || scene.kind === 'escape' ? 88 : 102, fontWeight: 800,
      lineHeight: 1.13, letterSpacing: -4, whiteSpace: 'pre-line', color: theme.white}}>
      {scene.title}
    </Interactive.Div>}
    <div style={{position: 'absolute', top: horizontal ? 190 : 565, left: horizontal ? 970 : 40,
      width: horizontal ? 850 : 1000, height: horizontal ? 612 : 720}}>
      <SceneVisual scene={scene} timeline={timeline} />
    </div>
    <div data-safe-text="model-note" style={{position: 'absolute', left: horizontal ? 120 : 86,
      top: horizontal ? 665 : 1300, width: horizontal ? 720 : 875, fontSize: horizontal ? 25 : 27,
      lineHeight: 1.5, color: theme.muted, maxWidth: horizontal ? 720 : 875}}>
      {scene.kind === 'projectile' ? 'Mô hình gần mặt đất · Bỏ qua lực cản' : 'Mô hình đơn giản · Không theo tỉ lệ'}
    </div>
    {scene.kind === 'conclusion' && <div style={{position: 'absolute', left: horizontal ? 120 : 86,
      top: horizontal ? 765 : 1615, color: theme.cyan, fontSize: 28, letterSpacing: 3}}>{channel.name.toLocaleUpperCase('vi-VN')}</div>}
  </AbsoluteFill>;
}

export const MoonOrbit = ({timeline}: MoonOrbitProps) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width} = useVideoConfig();
  return <AbsoluteFill data-video-root style={{fontFamily: theme.fontFamily, backgroundColor: theme.navy}}>
    <Background />
    {timeline.scenes.map(scene => <Sequence key={scene.id} name={scene.title.replaceAll('\n', ' ')}
      from={scene.startFrame} durationInFrames={scene.endFrame - scene.startFrame}>
      <Scene scene={scene} timeline={timeline} />
    </Sequence>)}
    <PhraseCaptions captions={timeline.captions} />
    <Audio name="Measured Vietnamese narration" src={staticFile(timeline.audioPath)} />
    <div style={{position: 'absolute', top: 0, left: 0, height: 5, width: width * frame / (durationInFrames - 1), backgroundColor: theme.cyan}} />
  </AbsoluteFill>;
};

export const MoonCover = () => <AbsoluteFill style={{fontFamily: theme.fontFamily, backgroundColor: theme.navy}}>
  <Background />
  <Interactive.Div name="Cover label" style={{position: 'absolute', left: 86, top: 180, color: theme.cyan, fontSize: 28, letterSpacing: 5}}>{channel.name.toLocaleUpperCase('vi-VN')} · 01</Interactive.Div>
  <Interactive.Div name="Cover title" style={{position: 'absolute', left: 86, top: 310, width: 890, color: theme.white, fontSize: 105, lineHeight: 1.1, letterSpacing: -4, fontWeight: 800}}><span style={{color: theme.yellow}}>VẪN RƠI.</span><br />SAO CHƯA<br />CHẠM ĐẤT?</Interactive.Div>
  <div style={{position: 'absolute', left: 40, top: 680, width: 1000, height: 720}}><HookDiagram time={1.5} /></div>
  <div style={{position: 'absolute', left: 86, top: 1510, color: theme.muted, fontSize: 38}}>Mặt Trăng không hề đứng yên.</div>
</AbsoluteFill>;
