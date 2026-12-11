import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition, type BrowserLog} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {completeStage, gateStatus, isApproved, loadEpisode, loadTimeline, stageHash, status} from './episode';
import {fileHash, probe, publicAsset, readJson, root, writeJson} from './files';

const chromiumOptions = {gl: 'angle' as const};
function formatId(format: string, episodeId = '001-moon-orbit'): string {
  if (!['vertical', 'horizontal'].includes(format)) throw new Error('Format must be vertical or horizontal.');
  if (episodeId === '007-moon-origin') {
    if (format !== 'vertical') throw new Error('The moon origin draft is authored for vertical video.');
    return 'MoonOriginVertical';
  }
  if (episodeId === '006-sound-echo') {
    if (format !== 'vertical') throw new Error('The sound draft is authored for vertical video.');
    return 'SoundEchoVertical';
  }
  if (episodeId !== '001-moon-orbit') throw new Error('No composition registered for episode ' + episodeId + '.');
  return format === 'vertical' ? 'MoonOrbitVertical' : 'MoonOrbitHorizontal';
}
async function renderingContext(path: string, format: string) {
  const timeline = loadTimeline(path);
  const serveUrl = await bundle({entryPoint: join(root, 'src/index.ts')});
  const browser = await openBrowser('chrome', {chromiumOptions});
  const inputProps = {timeline};
  try {
    const composition = await selectComposition({serveUrl, id: formatId(format, timeline.episodeId), inputProps, puppeteerInstance: browser, chromiumOptions});
    return {serveUrl, browser, inputProps, composition, timeline};
  } catch (error) {await browser.close({silent: true}); throw error;}
}

export async function preview(path: string, format: string): Promise<void> {
  const c = await renderingContext(path, format);
  const out = join(root, 'out', c.timeline.episodeId, `preview-${format}`);
  mkdirSync(out, {recursive: true});
  const frames = new Set([0, 20, 45, c.timeline.durationInFrames - 1]);
  for (const scene of c.timeline.scenes) {
    frames.add(Math.min(scene.endFrame - 1, scene.startFrame + 10));
    frames.add(Math.floor((scene.startFrame + scene.endFrame) / 2));
    frames.add(scene.endFrame - 1);
    if (scene.endFrame < c.timeline.durationInFrames) frames.add(scene.endFrame);
  }
  for (const caption of c.timeline.captions) frames.add(Math.floor((caption.startMs + caption.endMs) / 2000 * 30));
  const ordered = [...frames].sort((a, b) => a - b);
  const logs: string[] = [];
  const onBrowserLog = (log: BrowserLog) => {if (log.text.includes('_LAYOUT ')) logs.push(log.text);};
  const images: string[] = [];
  try {
    // Settle Chromium's initial compositor before comparing nonsequential frames.
    await renderStill({serveUrl: c.serveUrl, composition: c.composition, inputProps: c.inputProps,
      puppeteerInstance: c.browser, chromiumOptions, frame: 0, imageFormat: 'png'});
    for (const frame of ordered) {
      const image = join(out, `frame-${String(frame).padStart(5, '0')}.png`);
      await renderStill({serveUrl: c.serveUrl, composition: c.composition, inputProps: c.inputProps,
        puppeteerInstance: c.browser, chromiumOptions, frame, output: image, imageFormat: 'png', onBrowserLog});
      images.push(image);
      console.log(`Preview ${format}: frame ${frame}/${c.timeline.durationInFrames - 1}`);
    }
    const repeated = join(out, 'repeat-zero.png');
    await renderStill({serveUrl: c.serveUrl, composition: c.composition, inputProps: c.inputProps,
      puppeteerInstance: c.browser, chromiumOptions, frame: 0, output: repeated, imageFormat: 'png'});
    if (fileHash(images[0]) !== fileHash(repeated)) throw new Error('Frame 0 differs after nonsequential rendering.');
  } finally {await c.browser.close({silent: true});}
  const layouts = logs.map(log => JSON.parse(log.slice(log.indexOf('_LAYOUT ') + 8)) as {overflow: boolean});
  const report = {schemaVersion: 1, format, sourceHash: stageHash(path, 'preview'), frames: ordered, images,
    layoutChecks: layouts, frameOrderIndependent: true, visualInspection: 'not-reviewed'};
  writeJson(join(out, 'preview.json'), report);
  const size = format === 'vertical' ? '270:480' : '480:270';
  const imageList = join(out, 'frames.ffconcat');
  writeFileSync(imageList, images.map(image => `file '${image.replaceAll("'", "'\\''")}'`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', imageList,
    '-vf', `scale=${size},tile=4x${Math.ceil(images.length / 4)}:padding=8:margin=8:color=0x071426`, '-frames:v', '1', join(out, 'contact-sheet.jpg')]);
  if (layouts.some(l => l.overflow)) throw new Error('Text overflow detected; inspect preview.json and fix the layout.');
  completeStage(path, 'preview', [join(out, 'preview.json'), ...images]);
  console.log(`Preview evidence: ${out}`);
}

export async function render(path: string, format: string, draft: boolean): Promise<void> {
  const episode = loadEpisode(path, {requireAssets: true});
  if (!draft && (!isApproved(path, 'science-script') || !isApproved(path, 'storyboard'))) {
    throw new Error('Current science/script and storyboard approvals are required. Use --draft for a review draft only.');
  }
  if (episode.sources.claims.some(c => c.status === 'unresolved')) throw new Error('Unresolved scientific claims block rendering.');
  const hook = episode.hooks.candidates.find(h => h.id === episode.hooks.selectedId)!;
  if (!hook.measuredSeconds || hook.measuredSeconds > 3) throw new Error('A measured spoken hook <=3 seconds is required.');
  if (status(path).preview !== 'completed') throw new Error('Render current preview frames first; preview is missing or stale.');
  const expectedPreview = join(root, 'out', episode.brief.id, `preview-${format}`, 'preview.json');
  if (!existsSync(expectedPreview) || (readJson(expectedPreview) as {sourceHash: string}).sourceHash !== stageHash(path, 'preview')) {
    throw new Error(`Current ${format} preview evidence is required.`);
  }
  const c = await renderingContext(path, format);
  const out = join(root, 'out', c.timeline.episodeId);
  mkdirSync(out, {recursive: true});
  const output = join(out, `${draft ? 'draft' : 'pilot'}-${format}.mp4`);
  const temporaryOutput = output.replace('.mp4', '.rendering.mp4');
  let lastProgress = -1;
  try {
    await renderMedia({serveUrl: c.serveUrl, composition: c.composition, inputProps: c.inputProps,
      puppeteerInstance: c.browser, chromiumOptions, outputLocation: temporaryOutput, codec: 'h264', audioCodec: 'aac',
      audioBitrate: '192k', crf: 18, x264Preset: 'fast', pixelFormat: 'yuv420p', sampleRate: 48000,
      concurrency: 2, isProduction: false, overwrite: true,
      onProgress: ({progress}) => {const p = Math.floor(progress * 20) * 5;
        if (p !== lastProgress) {console.log(`Rendering ${format}: ${p}%`); lastProgress = p;}}});
    const cover = await selectComposition({serveUrl: c.serveUrl, id: c.timeline.episodeId === '007-moon-origin' ? 'MoonOriginCover' : c.timeline.episodeId === '006-sound-echo' ? 'SoundEchoCover' : 'MoonOrbitCover', puppeteerInstance: c.browser, chromiumOptions});
    await renderStill({serveUrl: c.serveUrl, composition: cover, puppeteerInstance: c.browser,
      chromiumOptions, frame: 0, output: join(out, 'thumbnail.rendering.png'), imageFormat: 'png'});
  } finally {await c.browser.close({silent: true});}
  const recordPath = join(path, 'render.json');
  if (existsSync(recordPath)) {
    const previous = readJson(recordPath) as {path: string; sha256: string};
    if (existsSync(previous.path) && fileHash(previous.path) === previous.sha256) {
      const archived = join(out, `revision-${previous.sha256.slice(0, 10)}.mp4`);
      if (!existsSync(archived)) copyFileSync(previous.path, archived);
      const historyPath = join(path, 'render-history.json');
      const history = existsSync(historyPath) ? readJson(historyPath) as unknown[] : [];
      history.push({...previous, path: archived});
      writeJson(historyPath, history);
    }
  }
  renameSync(temporaryOutput, output);
  renameSync(join(out, 'thumbnail.rendering.png'), join(out, 'thumbnail.png'));
  writeJson(join(path, 'render.json'), {schemaVersion: 1, path: output, sha256: fileHash(output), format,
    sourceHash: stageHash(path, 'render'), renderedAt: new Date().toISOString(), draft, finalHumanApproval: 'pending'});
  completeStage(path, 'render', [output, join(path, 'render.json'), join(out, 'thumbnail.png')]);
  console.log(`Video ready for final review: ${output}`);
}

function mediaReport(args: string[], destination: string): string {
  try {
    const result = execFileSync('ffmpeg', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 20 * 1024 * 1024});
    writeFileSync(destination, result);
    return result;
  } catch (error) {
    const e = error as {status?: number; stderr?: Buffer | string};
    writeFileSync(destination, String(e.stderr ?? error));
    throw new Error(`FFmpeg QA failed; see ${destination}. Status ${e.status}.`, {cause: error});
  }
}

export async function review(path: string, format: string): Promise<void> {
  formatId(format);
  const timeline = loadTimeline(path);
  const out = join(root, 'out', timeline.episodeId);
  const record = readJson(join(path, 'render.json')) as {path: string; sha256: string; sourceHash: string; format: string};
  if (record.sourceHash !== stageHash(path, 'render') || record.sha256 !== fileHash(record.path)) throw new Error('Rendered video is stale or changed.');
  const info = probe(record.path);
  const video = info.streams.find(s => s.codec_type === 'video');
  const audio = info.streams.find(s => s.codec_type === 'audio');
  const expected = record.format === 'vertical' ? [1080, 1920] : [1920, 1080];
  const dimensions = video?.width === expected[0] && video?.height === expected[1];
  const duration = Math.abs(Number(info.format.duration) - timeline.durationSeconds) < .15;
  const fps = video?.avg_frame_rate === '30/1';
  mediaReport(['-hide_banner', '-v', 'error', '-i', record.path, '-f', 'null', '-'], join(out, 'decode-check.log'));
  const {spawnSync} = await import('node:child_process');
  const stats = spawnSync('ffmpeg', ['-hide_banner', '-i', record.path, '-af', 'ebur128=peak=true',
    '-vf', 'blackdetect=d=0.3:pix_th=0.05:pic_th=0.98,freezedetect=n=-60dB:d=3', '-f', 'null', '-'],
    {encoding: 'utf8', maxBuffer: 20 * 1024 * 1024});
  writeFileSync(join(out, 'media-analysis.log'), stats.stderr);
  if (stats.status !== 0) throw new Error('Media analysis failed.');
  const peak = [...stats.stderr.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1)?.[1];
  const loudness = [...stats.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)?.[1];
  const warnings = stats.stderr.split('\n').filter(line => /black_start|freeze_start/.test(line));
  const checks = {dimensions, duration, fps, h264: video?.codec_name === 'h264', aac: audio?.codec_name === 'aac',
    decodable: true, hook: loadEpisode(path).hooks.candidates.find(h => h.id === loadEpisode(path).hooks.selectedId)!.measuredSeconds! <= 3,
    noClipping: peak !== undefined && Number(peak) < -.1};
  const report = {schemaVersion: 1, checkedAt: new Date().toISOString(), video: record, checks,
    durationSeconds: Number(info.format.duration), truePeakDbfs: peak ? Number(peak) : null,
    integratedLufs: loudness ? Number(loudness) : null, warnings, captionMethod: 'measured phrase clips; not word-aligned',
    voiceListening: isApproved(path, 'final-video') ? 'approved-by-human' : 'pending-human-review',
    finalHumanApproval: gateStatus(path, 'final-video'),
    visualInspection: existsSync(join(out, 'visual-inspection.json')) ? readJson(join(out, 'visual-inspection.json')) : 'not-reviewed'};
  writeJson(join(out, 'quality.json'), report);
  const reviewPath = join(path, 'review.md');
  const manual = readFileSync(reviewPath, 'utf8').replace(/\n<!-- AUTOMATED START -->[\s\S]*?<!-- AUTOMATED END -->/u, '');
  writeFileSync(reviewPath, `${manual}\n<!-- AUTOMATED START -->\n## Automated media checks\n\n${Object.entries(checks).map(([name, ok]) => `- ${name}: ${ok ? 'PASS' : 'FAIL'}`).join('\n')}\n\nDuration: ${info.format.duration} s. True peak: ${peak ?? 'unknown'} dBFS. Integrated loudness: ${loudness ?? 'unknown'} LUFS.\n\nFull report: out/${timeline.episodeId}/quality.json. Warnings need visual review; technical success does not grant human approval.\n<!-- AUTOMATED END -->\n`);
  console.log(JSON.stringify(report, null, 2));
  if (Object.values(checks).some(ok => !ok)) throw new Error('One or more technical checks failed.');
  if (!dimensions || !duration || !audio) throw new Error('Invalid rendered media.');
  if (fileHash(publicAsset(timeline.audioPath)) !== timeline.audioSha256) throw new Error('Audio changed during review.');
}
