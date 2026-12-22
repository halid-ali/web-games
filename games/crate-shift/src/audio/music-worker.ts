import { renderMusic } from './music.ts';
import type { SoundSetId } from './sound-sets.ts';

addEventListener('message', ({ data }: MessageEvent<SoundSetId>) => {
  const samples = renderMusic(data);
  // Hands the memory over instead of copying several megabytes.
  postMessage({ set: data, samples }, { transfer: [samples.buffer] });
});
