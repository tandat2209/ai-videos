import {parseArgs} from 'node:util';
import {closeSync, existsSync, mkdirSync, openSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {generateVoice, buildTimeline} from './audio';
import {episodePath, fileHash, readJson, root, writeJson} from './files';
import {completeStage, failStage, gateHash, isApproved, loadEpisode, loadTimeline, stageHash, status} from './episode';
import {Approvals} from '../src/lib/schemas';

const {positionals, values} = parseArgs({allowPositionals: true, options: {
  id: {type: 'string', default: '001'}, topic: {type: 'string'}, draft: {type: 'boolean', default: false},
  gate: {type: 'string'}, reviewer: {type: 'string'}, evidence: {type: 'string'},
  format: {type: 'string', default: 'vertical'},
}});
const command = positionals[0];

async function run(): Promise<void> {
  if (command === 'topic') {
    console.log('Curiosity-first seed topics; research and curriculum verification are still required.');
    const catalog = readJson(join(root, 'knowledge/catalog.json')) as {topics: {question: string; domain: string; curriculumStatus: string}[]};
    for (const [i, topic] of catalog.topics.entries()) console.log(`${i + 1}. [${topic.domain}] ${topic.question} (${topic.curriculumStatus})`);
    return;
  }
  if (command === 'create') {
    if (!values.topic) throw new Error('Pass --topic and a new --id.');
    if (!/^[a-zA-Z0-9_-]+$/.test(values.id!)) throw new Error('Invalid ID.');
    const path = join(root, 'episodes', values.id!);
    if (existsSync(path) || readdirSync(join(root, 'episodes')).some(name => name.startsWith(`${values.id}-`))) {
      throw new Error('Episode ID already exists; refusing to overwrite.');
    }
    mkdirSync(path, {recursive: true});
    writeJson(join(path, 'brief.json'), {schemaVersion: 1, id: values.id, topic: values.topic, language: 'vi-VN',
      audience: 'Học sinh 11–15 tuổi', domains: ['Physics'], targetSeconds: 60, fps: 30, curriculum: []});
    writeJson(join(path, 'sources.json'), {schemaVersion: 1, sources: [], claims: []});
    writeJson(join(path, 'approvals.json'), {schemaVersion: 1, records: []});
    writeJson(join(path, 'state.json'), {schemaVersion: 1, stages: {}});
    writeJson(join(path, 'assets.json'), {schemaVersion: 1, assets: []});
    writeFileSync(join(path, 'research.md'), '# Research pending\n\nRead primary sources, record claims, and verify curriculum references.\n');
    console.log(`Created ${path}. Research/script/storyboard authoring is required before validation and voice.`);
    return;
  }
  const path = episodePath(values.id);
  if (command === 'research' || command === 'script') {
    const brief = readJson(join(path, 'brief.json'));
    const out = join(root, 'out', values.id!);
    mkdirSync(out, {recursive: true});
    const task = command === 'research'
      ? 'Read .agents/skills/science-research/SKILL.md and science-fact-check/SKILL.md. Find and read primary sources; write sources.json and research.md with exact claim mappings. Verify the curriculum. Do not invent references.'
      : 'Read hook-generation, vietnamese-scriptwriting, and storyboard-generation skills. Write >=5 hooks, separate display/narration/subtitle fields, and a visual-purpose storyboard. Request human approval of science/script and storyboard.';
    writeFileSync(join(out, `${command}-task.md`), `# Agent authoring handoff\n\n${task}\n\nBrief:\n\n\`\`\`json\n${JSON.stringify(brief, null, 2)}\n\`\`\`\n`);
    console.log(`Wrote ${out}/${command}-task.md. This command prepares an agent handoff; it does not call an LLM or certify facts.`);
    return;
  }
  if (command === 'status') {
    console.log(JSON.stringify({stages: status(path), approvals: readJson(join(path, 'approvals.json'))}, null, 2));
    return;
  }
  if (command === 'approve' || command === 'changes') {
    if (!['science-script', 'storyboard', 'final-video'].includes(values.gate ?? '') || !values.reviewer || !values.evidence) {
      throw new Error('Pass --gate science-script|storyboard|final-video --reviewer NAME --evidence REVIEW_NOTE. Only record a real human decision.');
    }
    const approvals = Approvals.parse(readJson(join(path, 'approvals.json')));
    if (values.gate === 'final-video' && command === 'approve') {
      loadTimeline(path);
      const record = readJson(join(path, 'render.json')) as {path: string; sha256: string; sourceHash: string; finalHumanApproval: string};
      const qaPath = join(root, 'out', loadEpisode(path).brief.id, 'quality.json');
      const quality = readJson(qaPath) as {checks: Record<string, boolean>; video: {sha256: string}};
      if (record.sourceHash !== stageHash(path, 'render') || fileHash(record.path) !== record.sha256 ||
        quality.video.sha256 !== record.sha256 || Object.values(quality.checks).some(ok => !ok)) {
        throw new Error('Current rendered video and passing technical QA are required before final approval.');
      }
    }
    approvals.records.push({gate: values.gate as 'science-script' | 'storyboard' | 'final-video', reviewer: values.reviewer,
      at: new Date().toISOString(), decision: command === 'approve' ? 'approved' : 'changes-requested', artifactHash: gateHash(path, values.gate!), evidence: values.evidence});
    writeJson(join(path, 'approvals.json'), approvals);
    if (values.gate === 'final-video') {
      const metadataPath = join(path, 'metadata.json');
      writeJson(metadataPath, {...readJson(metadataPath) as object, finalApproval: command === 'approve' ? 'approved' : 'changes-requested'});
      const recordPath = join(path, 'render.json');
      const record = readJson(recordPath) as {path: string};
      writeJson(recordPath, {...record, finalHumanApproval: command === 'approve' ? 'approved' : 'changes-requested'});
      if (command === 'approve') completeStage(path, 'render', [record.path, recordPath, join(root, 'out', loadEpisode(path).brief.id, 'thumbnail.png')]);
    }
    console.log(`Recorded human decision: ${values.gate} — ${command === 'approve' ? 'approved' : 'changes requested'}.`);
    return;
  }
  loadEpisode(path);
  if (command === 'validate') {
    loadEpisode(path, {requireAssets: true});
    if (existsSync(join(path, 'timeline.json'))) loadTimeline(path);
    console.log('Episode schema and cross-artifact checks passed.');
    return;
  }
  if (command === 'voice') {
    if (!values.draft && !isApproved(path, 'science-script')) throw new Error('Science/script approval is missing or stale. Use --draft only for a review draft.');
    generateVoice(path);
    return;
  }
  if (command === 'timeline') {buildTimeline(path); return;}
  if (['preview', 'render', 'review'].includes(command ?? '')) {
    const renderer = await import('./render');
    if (command === 'preview') await renderer.preview(path, values.format!);
    if (command === 'render') await renderer.render(path, values.format!, values.draft!);
    if (command === 'review') await renderer.review(path, values.format!);
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

let lock: string | undefined;
try {
  if (['voice', 'timeline', 'preview', 'render', 'approve', 'changes'].includes(command ?? '')) {
    const path = episodePath(values.id);
    const candidate = join(path, '.pipeline.lock');
    closeSync(openSync(candidate, 'wx'));
    lock = candidate;
  }
  await run();
} catch (error) {
  if (lock && ['voice', 'timeline', 'preview', 'render'].includes(command ?? '')) {
    try {failStage(episodePath(values.id), command!, error instanceof Error ? error.message : String(error));} catch { /* Preserve the original error. */ }
  }
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  if (lock) rmSync(lock, {force: true});
}
