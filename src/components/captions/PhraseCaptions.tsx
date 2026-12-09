import {useLayoutEffect, useRef} from 'react';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import type {EpisodeTimeline} from '../../lib/schemas';
import theme from '../../../config/visual-theme.json';

export const PhraseCaptions = ({captions}: {captions: EpisodeTimeline['captions']}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const horizontal = width > height;
  const cue = captions.find(c => frame / fps * 1000 >= c.startMs && frame / fps * 1000 < c.endMs);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !cue) return;
    const handle = delayRender('Wait for caption layout dimensions');
    let finished = false;
    const measure = () => {
      if (finished || el.clientWidth === 0 || document.fonts.status !== 'loaded') return;
      console.info(`CAPTION_LAYOUT ${JSON.stringify({segmentId: cue.segmentId, overflow: el.scrollHeight > el.clientHeight + 2,
        height: el.scrollHeight, availableHeight: el.clientHeight, width: el.clientWidth, measuredPhrase: true})}`);
      finished = true;
      observer.disconnect();
      continueRender(handle);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    void document.fonts.ready.then(measure);
    return () => {observer.disconnect(); if (!finished) {finished = true; continueRender(handle);}};
  }, [cue]);
  if (!cue) return null;
  return <div style={{position: 'absolute', left: horizontal ? 120 : 86, right: horizontal ? 120 : 110,
    bottom: horizontal ? 112 : 375, borderTop: '1px solid #36536a', paddingTop: 24}}>
    <div ref={ref} data-safe-text="caption" style={{fontSize: !horizontal && cue.text.length > 70 ? 40 : 44, lineHeight: 1.42, fontWeight: 500,
      height: 128, color: theme.white, textAlign: horizontal ? 'center' : 'left', textWrap: 'balance'}}>{cue.text}</div>
  </div>;
};
