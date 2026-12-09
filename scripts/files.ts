import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

export const root = process.cwd();
export const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
export const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
export const fileHash = (path: string) => hash(readFileSync(path));
export function writeJson(path: string, value: unknown): void {
  mkdirSync(resolve(path, '..'), {recursive: true});
  const temporary = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(temporary, path);
}
export function episodePath(id = '001'): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Invalid episode ID.');
  const path = join(root, 'episodes', id === '001' ? '001-moon-orbit' : id);
  if (!existsSync(path)) throw new Error(`Episode not found: ${id}. Use episode:create first.`);
  return path;
}
export function publicAsset(path: string): string {
  const base = join(root, 'public');
  const result = resolve(base, path);
  if (relative(base, result).startsWith('..') || result === base) throw new Error('Asset path escapes public/.');
  return result;
}
export function probe(path: string) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', path],
    {encoding: 'utf8'})) as {format: {duration: string}; streams: {codec_type: string; codec_name: string;
      width?: number; height?: number; avg_frame_rate?: string; sample_rate?: string}[]};
}
