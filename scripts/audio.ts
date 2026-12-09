import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {VoiceResult, type EpisodeTimeline} from '../src/lib/schemas';
import {normalizeVietnamese} from '../src/lib/normalize';
import {completeStage, loadEpisode, timelineInputHash, voiceInputHash} from './episode';
import {fileHash, probe, publicAsset, readJson, root, writeJson} from './files';
import {createTtsProvider} from '../services/tts/provider';

const python = join(root, 'services/tts/.venv/bin/python');
export function generateVoice(path: string): void {
  const {script, hooks, brief} = loadEpisode(path);
  const voice = readJson(join(root, 'config/voice.json')) as {provider: string; voice: string; normalizerVersion: number;
    model: string; backend: string; precision: string};
  if (!voice.voice) throw new Error('Choose a preset in config/voice.json.');
  const models = readJson(join(root, 'services/tts/models.lock.json')) as {models: {repo: string}[]};
  if (voice.model !== models.models[0].repo || voice.backend !== 'onnx' || voice.precision !== 'fp32') {
    throw new Error('This adapter supports the pinned model with ONNX/fp32. Update the adapter and model lock before selecting other settings.');
  }
  const work = join(root, 'out', brief.id);
  mkdirSync(work, {recursive: true});
  const request = join(work, 'voice-request.json');
  const items = [...hooks.candidates.map(h => ({id: h.id, text: normalizeVietnamese(h.text)})),
    ...script.segments.map(s => ({id: s.id, text: normalizeVietnamese(s.narrationText, s.pronunciation)}))];
  const result = createTtsProvider(voice.provider).synthesize({voice: voice.voice, normalizerVersion: voice.normalizerVersion,
    outputDirectory: `public/episodes/${brief.id}/audio`, items}, request, join(path, 'voice.json'));
  result.inputHash = voiceInputHash(path);
  writeJson(join(path, 'voice.json'), result);
  for (const item of result.items) {
    const duration = Number(probe(publicAsset(item.path)).format.duration);
    if (Math.abs(duration - item.durationSeconds) > 0.002) throw new Error(`Audio duration disagreement: ${item.id}`);
  }
  for (const hook of hooks.candidates) {
    const audio = result.items.find(i => i.id === hook.id)!;
    hook.measuredSeconds = audio.durationSeconds;
    hook.audioPath = audio.path;
  }
  const chosen = hooks.candidates.find(h => h.id === hooks.selectedId)!;
  if (chosen.measuredSeconds! > 3) throw new Error('Chosen spoken hook exceeds 3 seconds. Rewrite and regenerate.');
  hooks.rationale = `Selected ${chosen.id}: names the Moon, creates an honest contradiction, and measures ${chosen.measuredSeconds!.toFixed(3)} s. Scores are editorial, not automated truth checks.`;
  writeJson(join(path, 'hooks.json'), hooks);
  completeStage(path, 'voice', [join(path, 'voice.json')]);
}

function srtTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

export function buildTimeline(path: string): EpisodeTimeline {
  const {brief, script, storyboard} = loadEpisode(path);
  const voice = VoiceResult.parse(readJson(join(path, 'voice.json')));
  if (voice.inputHash !== voiceInputHash(path)) throw new Error('Narration is stale. Rerun episode:voice.');
  const work = join(root, 'out', brief.id);
  mkdirSync(work, {recursive: true});
  const prefix = `episodes/${brief.id}`;
  const voiceConfig = readJson(join(root, 'config/voice.json')) as {readingRate?: number};
  const request = join(work, 'assemble-request.json');
  const report = join(work, 'assembly.json');
  writeJson(request, {outputPath: `${prefix}/narration-raw.wav`, readingRate: voiceConfig.readingRate ?? 1, items: script.segments.map(s => {
    const audio = voice.items.find(i => i.id === s.id);
    if (!audio || fileHash(publicAsset(audio.path)) !== audio.sha256) throw new Error(`Missing or changed clip: ${s.id}`);
    return {...audio, pauseAfterSeconds: s.pauseAfterSeconds};
  })});
  execFileSync(python, ['services/tts/assemble.py', request, report], {cwd: root, stdio: 'inherit'});
  const assembled = readJson(report) as {segments: EpisodeTimeline['segments']; durationSeconds: number};
  if (assembled.segments[0].endSeconds - assembled.segments[0].startSeconds > 3) {
    throw new Error('The final paced hook exceeds 3 seconds. Rewrite it instead of forcing a speed-up.');
  }
  const audioPath = `${prefix}/narration.wav`;
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', publicAsset(`${prefix}/narration-raw.wav`),
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s24le', publicAsset(audioPath)], {stdio: 'inherit'});
  const audioDuration = Number(probe(publicAsset(audioPath)).format.duration);
  if (Math.abs(audioDuration - assembled.durationSeconds) > 1 / 30) throw new Error('Audio normalization changed timing.');
  const durationInFrames = Math.ceil(audioDuration * brief.fps);
  const scenes = storyboard.scenes.map((scene, i) => {
    const first = assembled.segments.find(s => s.id === scene.segmentIds[0])!;
    const next = storyboard.scenes[i + 1];
    const end = next ? assembled.segments.find(s => s.id === next.segmentIds[0])!.startSeconds : audioDuration;
    return {id: scene.id, kind: scene.kind, title: scene.title, modelNote: scene.modelNote,
      startFrame: i === 0 ? 0 : Math.round(first.startSeconds * brief.fps),
      endFrame: next ? Math.round(end * brief.fps) : durationInFrames};
  });
  const captions = script.segments.map(s => {
    const interval = assembled.segments.find(i => i.id === s.id)!;
    return {text: s.subtitleText, startMs: interval.startSeconds * 1000, endMs: interval.endSeconds * 1000,
      timestampMs: null, confidence: null, segmentId: s.id};
  });
  const timeline: EpisodeTimeline = {schemaVersion: 1, episodeId: brief.id, fps: 30, durationInFrames,
    durationSeconds: durationInFrames / 30, audioPath, audioSha256: fileHash(publicAsset(audioPath)),
    inputHash: timelineInputHash(path), measured: true, segments: assembled.segments, scenes, captions};
  writeJson(join(path, 'timeline.json'), timeline);
  writeFileSync(join(work, 'subtitles.srt'), captions.map((c, i) => `${i + 1}\n${srtTime(c.startMs / 1000)} --> ${srtTime(c.endMs / 1000)}\n${c.text}\n`).join('\n'));
  writeJson(join(path, 'assets.json'), {schemaVersion: 1, assets: voice.items.map(item => ({id: item.id, path: item.path,
    type: 'audio/wav', sha256: item.sha256, durationSeconds: item.durationSeconds,
    provenance: 'Local VieNeu-TTS v3 Turbo, pinned model/codec; original Vietnamese script', license: 'Apache-2.0 model; see THIRD_PARTY.md'})).concat([
      {id: 'narration', path: audioPath, type: 'audio/wav', sha256: timeline.audioSha256, durationSeconds: audioDuration,
        provenance: 'Measured phrase concatenation and FFmpeg loudness normalization', license: 'Original narration using Apache-2.0 model'},
    ])});
  completeStage(path, 'timeline', [join(path, 'timeline.json'), publicAsset(audioPath), join(work, 'subtitles.srt')]);
  console.log(`${basename(path)}: ${audioDuration.toFixed(2)} s, ${durationInFrames} frames, ${captions.length} measured phrase captions.`);
  return timeline;
}
