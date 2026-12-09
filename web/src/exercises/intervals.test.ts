import { describe, expect, it } from 'vitest';
import { getInterval, type IntervalId } from '../theory/intervals';
import { DEFAULT_INTERVALS_CONFIG, generate, intervalItemKey, intervalNames } from './intervals';

const many = generate({ ...DEFAULT_INTERVALS_CONFIG, count: 300 });

describe('intervalItemKey', () => {
  it('formato permanente (vai para eventos salvos)', () => {
    expect(intervalItemKey('M3', 'asc')).toBe('interval:M3:asc');
    expect(intervalItemKey('P5', 'desc')).toBe('interval:P5:desc');
  });
});

describe('intervalNames (grafia)', () => {
  it('exemplos conhecidos', () => {
    expect(intervalNames(60, 'M3')).toEqual({ from: 'Dó', to: 'Mi' });
    expect(intervalNames(60, 'P5')).toEqual({ from: 'Dó', to: 'Sol' });
    expect(intervalNames(60, 'P8')).toEqual({ from: 'Dó', to: 'Dó' });
    expect(intervalNames(69, 'P5')).toEqual({ from: 'Lá', to: 'Mi' });
  });

  it('teclas pretas usam bemol e a nota de cima segue a contagem de letras', () => {
    expect(intervalNames(70, 'P5')).toEqual({ from: 'Si♭', to: 'Fá' }); // não "Lá♯ → Fá"
    expect(intervalNames(70, 'M3')).toEqual({ from: 'Si♭', to: 'Ré' });
    expect(intervalNames(61, 'P5')).toEqual({ from: 'Ré♭', to: 'Lá♭' });
    expect(intervalNames(66, 'M3')).toEqual({ from: 'Sol♭', to: 'Si♭' });
  });

  it('3ª maior de Ré é Fá♯ (♯ legítimo)', () => {
    expect(intervalNames(62, 'M3')).toEqual({ from: 'Ré', to: 'Fá♯' });
  });

  it('em toda a tessitura: sem alteração dupla e sem Mi♯/Si♯', () => {
    for (let root = 48; root <= 72; root++) {
      for (const id of ['M3', 'P5', 'P8'] as const) {
        const { from, to } = intervalNames(root, id);
        expect(`${from} ${to}`).not.toMatch(/𝄫|𝄪|Mi♯|Si♯|Fá♭|Dó♭/);
      }
    }
  });
});

describe('generate (intervalos, nível 1)', () => {
  it('gera a quantidade pedida', () => {
    expect(generate().length).toBe(10);
  });

  it('a resposta certa está entre as opções, e as opções não se repetem', () => {
    for (const q of many) {
      const ids = q.options.map((o) => o.id);
      expect(ids).toContain(q.answerId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(ids.length);
    }
  });

  it('só usa 3ª maior, 5ª justa e 8ª justa, com os rótulos da referência', () => {
    const labels = many[0].options.map((o) => o.label);
    expect(labels).toEqual(['3ª maior', '5ª justa', '8ª justa']);
  });

  it('as notas tocadas batem com a resposta (ascendente)', () => {
    for (const q of many) {
      const [spec] = q.play;
      expect(q.play).toHaveLength(1);
      expect(spec.mode).toBe('melodic');
      const [root, top] = spec.notes;
      expect(top - root).toBe(getInterval(q.answerId as IntervalId).semitones);
      expect(q.itemKey).toBe(`interval:${q.answerId}:asc`);
    }
  });

  it('optionPlay toca cada opção a partir da mesma nota; a certa é igual a play', () => {
    for (const q of many) {
      expect(q.optionPlay).toBeDefined();
      const play = q.optionPlay!;
      expect(Object.keys(play).sort()).toEqual(q.options.map((o) => o.id).sort());
      expect(play[q.answerId]).toEqual(q.play);
      const root = q.play[0].notes[0];
      for (const o of q.options) {
        expect(play[o.id][0].notes[0]).toBe(root);
        expect(play[o.id][0].notes[1] - root).toBe(getInterval(o.id as IntervalId).semitones);
      }
    }
  });

  it('respeita a tessitura', () => {
    const [low, high] = DEFAULT_INTERVALS_CONFIG.range;
    for (const q of many) {
      for (const n of q.optionPlay![q.options[2].id][0].notes) {
        expect(n).toBeGreaterThanOrEqual(low);
        expect(n).toBeLessThanOrEqual(high);
      }
    }
  });

  it('nunca repete a mesma questão duas vezes seguidas', () => {
    for (let i = 1; i < many.length; i++) {
      const same =
        many[i].answerId === many[i - 1].answerId &&
        many[i].play[0].notes[0] === many[i - 1].play[0].notes[0];
      expect(same).toBe(false);
    }
  });

  it('explain no formato "Era uma 3ª maior: Dó → Mi · 4 semitons."', () => {
    for (const q of many) {
      expect(q.explain).toMatch(/^Era uma \d.* (maior|justa): \S+ → \S+ · \d+ semitons\.$/);
    }
  });

  it('reviewLabel descreve o item: "5ª justa ascendente"', () => {
    for (const q of many) {
      const answer = q.options.find((o) => o.id === q.answerId)!.label;
      expect(q.reviewLabel).toBe(`${answer} ascendente`);
    }
  });

  it('ids de questão são únicos', () => {
    expect(new Set(many.map((q) => q.id)).size).toBe(many.length);
  });

  it('com strength vazio, os três itens aparecem', () => {
    expect(new Set(many.map((q) => q.answerId))).toEqual(new Set(['M3', 'P5', 'P8']));
  });

  it('itens fracos saem mais que itens fortes', () => {
    const qs = generate(
      { ...DEFAULT_INTERVALS_CONFIG, count: 600 },
      { 'interval:M3:asc': 1, 'interval:P5:asc': 0, 'interval:P8:asc': 0 },
    );
    const m3 = qs.filter((q) => q.answerId === 'M3').length;
    expect(m3).toBeLessThan(qs.length / 6); // M3 forte: peso mínimo (~5%)
  });
});
