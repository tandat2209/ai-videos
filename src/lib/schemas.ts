import {z} from 'zod';

const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);
const text = z.string().min(1);
const version = {schemaVersion: z.literal(1)};
export const Brief = z.object({...version, id, topic: text, language: z.literal('vi-VN'),
  audience: text, domains: z.array(text).min(1), targetSeconds: z.number().positive(),
  fps: z.literal(30), curriculum: z.array(z.object({grade: z.number().int().min(6).max(9),
    topic: text, sourceId: id, scope: z.enum(['foundation', 'extension'])}))});
export const Sources = z.object({...version,
  sources: z.array(z.object({id, url: z.url(), title: text, organization: text,
    accessed: text, section: text, status: z.enum(['read', 'unverified']), usage: text})),
  claims: z.array(z.object({id, statement: text, sourceIds: z.array(id).min(1),
    status: z.enum(['verified', 'simplified-model', 'unresolved']), note: z.string()}))});
const scores = z.object({curiosity: z.number().min(1).max(5), surprise: z.number().min(1).max(5),
  clarity: z.number().min(1).max(5), engagement: z.number().min(1).max(5),
  visualPotential: z.number().min(1).max(5), accuracy: z.number().min(1).max(5),
  naturalDelivery: z.number().min(1).max(5)});
export const Hooks = z.object({...version, selectedId: id, rationale: text,
  candidates: z.array(z.object({id, text, scores, note: text,
    measuredSeconds: z.number().positive().optional(), audioPath: text.optional()})).min(5)});
export const Script = z.object({...version, episodeId: id,
  segments: z.array(z.object({id, sceneId: id, displayText: text, narrationText: text,
    subtitleText: text, claimIds: z.array(id), pauseAfterSeconds: z.number().min(0).max(3),
    pronunciation: z.record(z.string(), z.string()).default({})})).min(1)});
export const Storyboard = z.object({...version, episodeId: id,
  scenes: z.array(z.object({id, kind: z.enum(['hook', 'apple', 'projectile', 'cannon', 'vectors', 'escape', 'conclusion', 'sound', 'moon-origin']),
    segmentIds: z.array(id).min(1), title: text, learningPurpose: text, visual: text,
    modelNote: text, provisionalStartSeconds: z.number().min(0), provisionalEndSeconds: z.number().positive()})).min(1)});
export const AudioItem = z.object({id, path: text, samples: z.number().int().positive(),
  sampleRate: z.number().int().positive(), durationSeconds: z.number().positive(), sha256: text,
  cacheKey: text, voice: text, cached: z.boolean(), generationSeconds: z.number().min(0)});
export const VoiceResult = z.object({...version, provider: z.literal('vieneu'), models: z.unknown(), inputHash: text.optional(), items: z.array(AudioItem)});
export const Caption = z.object({text, startMs: z.number().min(0), endMs: z.number().positive(),
  timestampMs: z.number().nullable(), confidence: z.number().nullable(), segmentId: id});
export const Timeline = z.object({...version, episodeId: id, fps: z.literal(30),
  durationInFrames: z.number().int().positive(), durationSeconds: z.number().positive(),
  audioPath: text, audioSha256: text, inputHash: text, measured: z.literal(true),
  segments: z.array(z.object({id, startSeconds: z.number().min(0), endSeconds: z.number().positive(),
    audioPath: text, sourceSha256: text})),
  scenes: z.array(z.object({id, kind: Storyboard.shape.scenes.element.shape.kind, title: text,
    startFrame: z.number().int().min(0), endFrame: z.number().int().positive(), modelNote: text})),
  captions: z.array(Caption)});
export const Assets = z.object({...version, assets: z.array(z.object({id, path: text, type: text,
  sha256: text, provenance: text, license: text, durationSeconds: z.number().positive().optional()}))});
export const Metadata = z.object({...version, title: text, titleOptions: z.array(text).min(1),
  description: text, tags: z.array(text), thumbnailBrief: text, sourceUrls: z.array(z.url()),
  publishing: z.literal('manual-only'), finalApproval: z.enum(['pending', 'approved', 'changes-requested'])});
export const Approvals = z.object({...version, records: z.array(z.object({gate: z.enum(['science-script', 'storyboard', 'final-video']),
  reviewer: text, at: text, artifactHash: text, decision: z.enum(['approved', 'changes-requested']), evidence: text}))});

export type EpisodeTimeline = z.infer<typeof Timeline>;
export type EpisodeScript = z.infer<typeof Script>;
export type EpisodeStoryboard = z.infer<typeof Storyboard>;
export type NarrationResult = z.infer<typeof VoiceResult>;
