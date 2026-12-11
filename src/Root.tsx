import {Composition, Still} from 'remotion';
import timelineJson from '../episodes/001-moon-orbit/timeline.json';
import {Timeline} from './lib/schemas';
import {MoonCover, MoonOrbit} from './compositions/MoonOrbit';

import soundTimelineJson from '../episodes/006-sound-echo/timeline.json';
import {SoundEcho, SoundEchoCover} from './compositions/SoundEcho';

import originTimelineJson from '../episodes/007-moon-origin/timeline.json';
import {MoonOrigin, MoonOriginCover} from './compositions/MoonOrigin';

const originTimeline = Timeline.parse(originTimelineJson);
const soundTimeline = Timeline.parse(soundTimelineJson);
const timeline = Timeline.parse(timelineJson);

export const RemotionRoot = () => <>
  <Composition id="MoonOrbitVertical" component={MoonOrbit} width={1080} height={1920} fps={30}
    durationInFrames={timeline.durationInFrames} defaultProps={{timeline}}
    calculateMetadata={({props}) => ({durationInFrames: props.timeline.durationInFrames})} />
  <Composition id="MoonOrbitHorizontal" component={MoonOrbit} width={1920} height={1080} fps={30}
    durationInFrames={timeline.durationInFrames} defaultProps={{timeline}}
    calculateMetadata={({props}) => ({durationInFrames: props.timeline.durationInFrames})} />
  <Still id="MoonOrbitCover" component={MoonCover} width={1080} height={1920} />
  <Composition id="SoundEchoVertical" component={SoundEcho} width={1080} height={1920} fps={30}
    durationInFrames={soundTimeline.durationInFrames} defaultProps={{timeline:soundTimeline}}
    calculateMetadata={({props})=>({durationInFrames:props.timeline.durationInFrames})}/>
  <Still id="SoundEchoCover" component={SoundEchoCover} width={1080} height={1920}/>
  <Composition id="MoonOriginVertical" component={MoonOrigin} width={1080} height={1920} fps={30}
    durationInFrames={originTimeline.durationInFrames} defaultProps={{timeline:originTimeline}}
    calculateMetadata={({props})=>({durationInFrames:props.timeline.durationInFrames})}/>
  <Still id="MoonOriginCover" component={MoonOriginCover} width={1080} height={1920}/>
</>;
