import * as Tone from 'tone';

/** Instrumentos disponíveis. Violão e guitarra entram aqui quando tiverem samples. */
export type InstrumentId = 'piano';

type InstrumentDef = {
  id: InstrumentId;
  label: string;
  /** Pasta dos samples em public/. O Vite serve public/ na raiz do site. */
  baseUrl: string;
  /** Nota (formato do Tone: "D#2") → arquivo ("Ds2.mp3"). */
  urls: Record<string, string>;
};

/**
 * Salamander Grand Piano: 1 sample a cada 3 semitons (C, D#, F#, A), de C2 a C6.
 * O Sampler transpõe o sample mais próximo para as notas que faltam.
 * No nome do arquivo o "#" vira "s" (Ds2.mp3), porque "#" quebra URLs.
 */
function pianoUrls(): Record<string, string> {
  const urls: Record<string, string> = {};
  for (let octave = 2; octave <= 5; octave++) {
    for (const note of ['C', 'D#', 'F#', 'A']) {
      urls[`${note}${octave}`] = `${note.replace('#', 's')}${octave}.mp3`;
    }
  }
  urls['C6'] = 'C6.mp3';
  return urls;
}

export const INSTRUMENTS: Record<InstrumentId, InstrumentDef> = {
  piano: {
    id: 'piano',
    label: 'Piano',
    baseUrl: `${import.meta.env.BASE_URL}samples/piano/`,
    urls: pianoUrls(),
  },
};

// Cache de Promises: chamar loadInstrument duas vezes não baixa os samples duas vezes.
// (Em Java seria um Map<id, CompletableFuture<Sampler>>.)
const cache = new Map<InstrumentId, Promise<Tone.Sampler>>();

/** Carrega o instrumento sob demanda. Se falhar, esquece o cache para poder tentar de novo. */
export function loadInstrument(id: InstrumentId): Promise<Tone.Sampler> {
  const cached = cache.get(id);
  if (cached) return cached;

  const def = INSTRUMENTS[id];
  const promise = new Promise<Tone.Sampler>((resolve, reject) => {
    const sampler = new Tone.Sampler({
      urls: def.urls,
      baseUrl: def.baseUrl,
      release: 1,
      onload: () => resolve(sampler),
      onerror: (error) => reject(error),
    }).toDestination();
  });

  cache.set(id, promise);
  promise.catch(() => cache.delete(id));
  return promise;
}
