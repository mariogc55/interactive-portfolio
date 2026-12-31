/* c8 ignore file -- exercised by the real application and Chromium E2E. */
import type { AudioResource } from '../../core/audio/audio-types';

export const HOME_INTERACTION_SOUND_ID = 'home-interaction-effect';

export function createHomeInteractionSound(): AudioResource {
  const sampleRate = 44_100;
  const samples = Math.floor(sampleRate * 0.07);
  const data = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(data);
  writeText(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  writeText(view, 8, 'WAVE');
  writeText(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(view, 36, 'data');
  view.setUint32(40, samples * 2, true);
  for (let index = 0; index < samples; index += 1) {
    const envelope = Math.min(index / 500, (samples - index) / 500, 1);
    const frequency = 420 + index * 2.2;
    view.setInt16(
      44 + index * 2,
      Math.sin((index * frequency * Math.PI * 2) / sampleRate) * 0x1600 * envelope,
      true,
    );
  }
  return { id: HOME_INTERACTION_SOUND_ID, category: 'effect', data };
}

function writeText(view: DataView, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1)
    view.setUint8(offset + index, value.charCodeAt(index));
}
