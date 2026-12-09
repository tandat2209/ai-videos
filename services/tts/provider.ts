import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {VoiceResult, type NarrationResult} from '../../src/lib/schemas';
import {readJson, root, writeJson} from '../../scripts/files';

export type SynthesisRequest = {voice: string; normalizerVersion: number; outputDirectory: string;
  items: {id: string; text: string}[]};
export interface TtsProvider {
  readonly id: string;
  synthesize(request: SynthesisRequest, requestPath: string, resultPath: string): NarrationResult;
}

export class LocalVieneuProvider implements TtsProvider {
  readonly id = 'vieneu';
  synthesize(request: SynthesisRequest, requestPath: string, resultPath: string): NarrationResult {
    writeJson(requestPath, request);
    execFileSync(join(root, 'services/tts/.venv/bin/python'), ['services/tts/synthesize.py', requestPath, resultPath],
      {cwd: root, stdio: 'inherit'});
    return VoiceResult.parse(readJson(resultPath));
  }
}

export function createTtsProvider(id: string): TtsProvider {
  if (id !== 'vieneu') throw new Error(`TTS provider ${id} is not installed. Add an adapter; no automatic API fallback is permitted.`);
  return new LocalVieneuProvider();
}
