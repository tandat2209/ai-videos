import assert from 'node:assert/strict';
import {circularOrbit, gravity, trajectory} from '../src/lib/physics';
import {normalizeVietnamese} from '../src/lib/normalize';
import {cpSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gateHash, isApproved, loadEpisode, timelineInputHash, voiceInputHash} from '../scripts/episode';
import {publicAsset, readJson, writeJson} from '../scripts/files';
import type {EpisodeScript} from '../src/lib/schemas';

assert.equal(normalizeVietnamese('H₂O, CO₂, NaCl, 20 Hz, 100°C, 3 × 10⁸ m/s'),
  'nước, khí carbon dioxide, sodium chloride, hai mươi héc, một trăm độ C, ba nhân mười mũ tám mét trên giây');
assert.throws(() => normalizeVietnamese('440 Hz'), /override/);
assert.equal(normalizeVietnamese('440 Hz', {'440 Hz': 'bốn trăm bốn mươi héc'}), 'bốn trăm bốn mươi héc');
for (const t of [0, 1, 3, 9, 0.1]) {
  const {position: p, velocity: v} = circularOrbit(t);
  const g = gravity(p);
  assert.ok(Math.abs(p.x * v.x + p.y * v.y) < 1e-12, 'Velocity must be tangent.');
  assert.ok(p.x * g.x + p.y * g.y < 0, 'Gravity must point inward.');
}
const speed = Math.sqrt(1 / 1.12);
const coarse = trajectory(speed, 1600, 0.004).at(-1)!;
const fine = trajectory(speed, 3200, 0.002).at(-1)!;
const exact = circularOrbit(6.4, 1.12, 1, Math.PI / 2);
// The launched cannon travels clockwise, unlike the default analytic orientation.
const error = (p: {x: number; y: number}) => Math.hypot(p.x + exact.position.x, p.y - exact.position.y);
assert.ok(error(fine.position) < error(coarse.position) / 3, 'Integrator must converge as timestep halves.');
assert.ok(Math.abs(Math.hypot(fine.position.x, fine.position.y) - 1.12) < 1e-4);
assert.ok(trajectory(0.3).length < 1601, 'Slow projectile must reach the surface.');
const temp = mkdtempSync(join(tmpdir(), 'science-episode-check-'));
try {
  cpSync('episodes/001-moon-orbit', temp, {recursive: true});
  // Content checks must work while a pilot is being revised or its ignored media is absent.
  writeJson(join(temp, 'assets.json'), {schemaVersion: 1, assets: []});
  loadEpisode(temp);
  const scriptPath = join(temp, 'script.json');
  const script = readJson(scriptPath) as EpisodeScript;
  const original = JSON.stringify(script);
  const voiceHash = voiceInputHash(temp);
  const timingHash = timelineInputHash(temp);
  script.segments[1].subtitleText += ' ';
  writeJson(scriptPath, script);
  assert.equal(voiceInputHash(temp), voiceHash, 'Caption-only edits must not invalidate speech.');
  assert.notEqual(timelineInputHash(temp), timingHash, 'Caption edits must invalidate the final timeline.');
  script.segments[1].narrationText += ' Thay đổi lời dẫn.';
  writeJson(scriptPath, script);
  assert.notEqual(voiceInputHash(temp), voiceHash, 'Narration changes must invalidate speech.');
  writeJson(scriptPath, JSON.parse(original));
  const approvedHookContent = gateHash(temp, 'science-script');
  const hooks = readJson(join(temp, 'hooks.json')) as {candidates: {measuredSeconds?: number}[]};
  hooks.candidates[0].measuredSeconds = 2.8;
  writeJson(join(temp, 'hooks.json'), hooks);
  assert.equal(gateHash(temp, 'science-script'), approvedHookContent, 'Mechanical audition metadata must not change approved wording.');
  const record = {gate: 'science-script', reviewer: 'isolated automated fixture', at: '2026-12-09T00:00:00Z',
    artifactHash: gateHash(temp, 'science-script'), decision: 'approved', evidence: 'Fixture, not a human approval.'};
  writeJson(join(temp, 'approvals.json'), {schemaVersion: 1, records: [record]});
  assert.equal(isApproved(temp, 'science-script'), true);
  writeJson(join(temp, 'approvals.json'), {schemaVersion: 1, records: [record, {...record, decision: 'changes-requested'}]});
  assert.equal(isApproved(temp, 'science-script'), false, 'A later rejection must override an earlier approval.');
  const sources = readJson(join(temp, 'sources.json')) as {claims: {sourceIds: string[]}[]};
  sources.claims[0].sourceIds = ['fabricated-source'];
  writeJson(join(temp, 'sources.json'), sources);
  assert.throws(() => loadEpisode(temp), /missing source/);
  assert.throws(() => publicAsset('../outside.wav'), /escapes/);
} finally {rmSync(temp, {recursive: true, force: true});}
console.log('Normalizer, orbital physics, citation, timing, cache-invalidation and approval checks passed.');
