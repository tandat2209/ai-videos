import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {Approvals, Brief, Hooks, Metadata, Script, Sources, Storyboard, Timeline, Assets, VoiceResult} from '../src/lib/schemas';
import {fileHash, hash, publicAsset, readJson, root, writeJson} from './files';
import {normalizeVietnamese} from '../src/lib/normalize';

export function loadEpisode(path: string, options: {requireAssets?: boolean} = {}) {
  const brief = Brief.parse(readJson(join(path, 'brief.json')));
  const sources = Sources.parse(readJson(join(path, 'sources.json')));
  const hooks = Hooks.parse(readJson(join(path, 'hooks.json')));
  const script = Script.parse(readJson(join(path, 'script.json')));
  const storyboard = Storyboard.parse(readJson(join(path, 'storyboard.json')));
  const metadata = Metadata.parse(readJson(join(path, 'metadata.json')));
  const approvals = Approvals.parse(readJson(join(path, 'approvals.json')));
  const assets = Assets.parse(readJson(join(path, 'assets.json')));
  for (const asset of options.requireAssets ? assets.assets : []) {
    const file = publicAsset(asset.path);
    if (!existsSync(file) || fileHash(file) !== asset.sha256) throw new Error(`Missing or changed asset: ${asset.id}`);
  }
  for (const [name, values] of [['source', sources.sources], ['claim', sources.claims], ['hook', hooks.candidates],
    ['segment', script.segments], ['scene', storyboard.scenes]] as const) {
    if (new Set(values.map(x => x.id)).size !== values.length) throw new Error(`Duplicate ${name} IDs.`);
  }
  if (script.episodeId !== brief.id || storyboard.episodeId !== brief.id) throw new Error('Episode ID mismatch.');
  const sourceIds = new Set(sources.sources.map(s => s.id));
  const claimIds = new Set(sources.claims.map(c => c.id));
  for (const claim of sources.claims) for (const id of claim.sourceIds) {
    if (!sourceIds.has(id)) throw new Error(`Claim ${claim.id} references missing source ${id}.`);
  }
  for (const segment of script.segments) {
    if (!storyboard.scenes.some(s => s.id === segment.sceneId && s.segmentIds.includes(segment.id))) {
      throw new Error(`Segment ${segment.id} is not assigned to its storyboard scene.`);
    }
    for (const claim of segment.claimIds) if (!claimIds.has(claim)) throw new Error(`Missing claim ${claim}.`);
  }
  const assigned = storyboard.scenes.flatMap(s => s.segmentIds);
  if (new Set(assigned).size !== assigned.length || assigned.length !== script.segments.length ||
    assigned.some(id => !script.segments.some(s => s.id === id))) throw new Error('Storyboard segment coverage is invalid.');
  if (!hooks.candidates.some(h => h.id === hooks.selectedId)) throw new Error('Selected hook does not exist.');
  if (script.segments[0].narrationText !== hooks.candidates.find(h => h.id === hooks.selectedId)!.text) {
    throw new Error('Script opening does not match selected hook.');
  }
  return {brief, sources, hooks, script, storyboard, metadata, approvals};
}

export function timelineInputHash(path: string): string {
  const voice = VoiceResult.parse(readJson(join(path, 'voice.json')));
  return hash(JSON.stringify({script: readJson(join(path, 'script.json')), board: readJson(join(path, 'storyboard.json')),
    clips: voice.items.map(({id, sha256, samples, sampleRate}) => ({id, sha256, samples, sampleRate})),
    readingRate: (readJson(join(root, 'config/voice.json')) as {readingRate?: number}).readingRate ?? 1,
    assembly: fileHash(join(root, 'services/tts/assemble.py'))}));
}

export function voiceInputHash(path: string): string {
  const script = Script.parse(readJson(join(path, 'script.json')));
  const hooks = Hooks.parse(readJson(join(path, 'hooks.json')));
  const voice = readJson(join(root, 'config/voice.json')) as Record<string, unknown>;
  return hash(JSON.stringify({segments: script.segments.map(s => ({id: s.id, text: normalizeVietnamese(s.narrationText, s.pronunciation)})),
    hooks: hooks.candidates.map(h => ({id: h.id, text: normalizeVietnamese(h.text)})),
    voice: {provider: voice.provider, voice: voice.voice, model: voice.model, backend: voice.backend, precision: voice.precision, normalizerVersion: voice.normalizerVersion},
    models: readJson(join(root, 'services/tts/models.lock.json')), adapter: fileHash(join(root, 'services/tts/synthesize.py')),
    provider: fileHash(join(root, 'services/tts/provider.ts')),
    normalizer: fileHash(join(root, 'src/lib/normalize.ts'))}));
}

export function loadTimeline(path: string) {
  const t = Timeline.parse(readJson(join(path, 'timeline.json')));
  if (t.inputHash !== timelineInputHash(path)) throw new Error('Timeline is stale. Rerun episode:timeline.');
  if (fileHash(publicAsset(t.audioPath)) !== t.audioSha256) throw new Error('Narration checksum mismatch.');
  const voice = VoiceResult.parse(readJson(join(path, 'voice.json')));
  if (voice.inputHash !== voiceInputHash(path)) throw new Error('Narration is stale. Rerun episode:voice.');
  for (const item of voice.items) if (fileHash(publicAsset(item.path)) !== item.sha256) throw new Error(`Audio asset changed: ${item.id}`);
  let boundary = 0;
  for (const scene of t.scenes) {
    if (scene.startFrame !== boundary || scene.endFrame <= scene.startFrame) throw new Error('Scene gaps or overlaps.');
    boundary = scene.endFrame;
  }
  if (boundary !== t.durationInFrames) throw new Error('Scenes do not cover the full composition.');
  let captionEnd = 0;
  for (const cue of t.captions) {
    if (cue.endMs <= cue.startMs || cue.startMs < captionEnd || cue.endMs > t.durationSeconds * 1000 + 1) throw new Error('Invalid caption interval.');
    const segment = t.segments.find(s => s.id === cue.segmentId);
    if (!segment || cue.startMs < segment.startSeconds * 1000 - 1 || cue.endMs > segment.endSeconds * 1000 + 1) throw new Error('Caption outside its measured phrase.');
    captionEnd = cue.endMs;
  }
  return t;
}

export function gateHash(path: string, gate: string): string {
  if (gate === 'final-video') {
    const record = readJson(join(path, 'render.json')) as {path: string; sourceHash: string};
    return hash(JSON.stringify({videoSha256: fileHash(record.path), sourceHash: record.sourceHash}));
  }
  const files = gate === 'science-script' ? ['brief.json', 'research.md', 'sources.json', 'script.json']
    : gate === 'storyboard' ? ['storyboard.json', 'script.json'] : ['render.json', 'review.md'];
  const inputs: unknown[] = files.map(file => [file, fileHash(join(path, file))]);
  if (gate === 'science-script') {
    const hooks = Hooks.parse(readJson(join(path, 'hooks.json')));
    // Audio measurements are mechanical evidence; approved hook wording/scores remain bound.
    inputs.push({selectedId: hooks.selectedId, candidates: hooks.candidates.map(({id, text, scores, note}) => ({id, text, scores, note}))});
  }
  return hash(JSON.stringify(inputs));
}

export function isApproved(path: string, gate: string): boolean {
  return gateStatus(path, gate) === 'approved';
}
export function gateStatus(path: string, gate: string): 'pending' | 'approved' | 'changes-requested' | 'stale' {
  const approvals = Approvals.parse(readJson(join(path, 'approvals.json')));
  const latest = approvals.records.filter(a => a.gate === gate).at(-1);
  if (!latest) return 'pending';
  try {
    if (latest.artifactHash !== gateHash(path, gate)) return 'stale';
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return 'stale';
    throw error;
  }
  return latest.decision;
}

type StageState = {inputHash: string; outputs: Record<string, string>; completedAt: string; status: string; error?: string};
type State = {schemaVersion: number; stages: Record<string, StageState>};
export function treeHash(path: string): string {
  const names = readdirSync(path, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name));
  return hash(names.map(n => `${n.name}:${n.isDirectory() ? treeHash(join(path, n.name)) : fileHash(join(path, n.name))}`).join('\n'));
}
export function stageHash(path: string, stage: string): string {
  if (stage === 'voice') return voiceInputHash(path);
  if (stage === 'timeline') return timelineInputHash(path);
  const files = stage === 'voice' ? ['script.json', '../../config/voice.json', '../../services/tts/models.lock.json']
    : stage === 'timeline' ? ['script.json', 'storyboard.json', 'voice.json']
    : ['timeline.json', 'script.json', 'storyboard.json'];
  const inputs: unknown[] = files.map(f => [f, existsSync(join(path, f)) ? fileHash(join(path, f)) : null]);
  if (['preview', 'render'].includes(stage)) {
    inputs.push(treeHash(join(root, 'src')), fileHash(join(root, 'config/visual-theme.json')), fileHash(join(path, 'assets.json')));
    const assets = Assets.parse(readJson(join(path, 'assets.json')));
    inputs.push(assets.assets.map(asset => [asset.path, existsSync(publicAsset(asset.path)) ? fileHash(publicAsset(asset.path)) : null]));
  }
  return hash(JSON.stringify(inputs));
}
export function completeStage(path: string, stage: string, outputs: string[]): void {
  const state = readJson(join(path, 'state.json')) as State;
  state.stages[stage] = {status: 'completed', completedAt: new Date().toISOString(), inputHash: stageHash(path, stage),
    outputs: Object.fromEntries(outputs.map(p => [p, fileHash(p)]))};
  writeJson(join(path, 'state.json'), state);
}
export function failStage(path: string, stage: string, error: string): void {
  const state = readJson(join(path, 'state.json')) as State;
  state.stages[stage] = {...state.stages[stage], status: 'failed', error,
    inputHash: stageHash(path, stage), outputs: state.stages[stage]?.outputs ?? {},
    completedAt: state.stages[stage]?.completedAt ?? ''};
  writeJson(join(path, 'state.json'), state);
}
export function status(path: string) {
  const state = readJson(join(path, 'state.json')) as State;
  return Object.fromEntries(['voice', 'timeline', 'preview', 'render'].map(stage => {
    const s = state.stages[stage];
    if (!s) return [stage, 'pending'];
    if (s.status === 'failed') return [stage, 'failed'];
    const valid = s.inputHash === stageHash(path, stage) && Object.entries(s.outputs).every(([p, digest]) => existsSync(p) && fileHash(p) === digest);
    return [stage, valid ? 'completed' : 'stale'];
  }));
}

export const researchText = (path: string) => readFileSync(join(path, 'research.md'), 'utf8');
