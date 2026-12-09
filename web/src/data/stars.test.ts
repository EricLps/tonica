import { describe, expect, it } from 'vitest';
import { starsFor } from './stars';

describe('starsFor', () => {
  it.each([
    [1, 3],
    [0.9, 3],
    [0.89, 2],
    [0.7, 2],
    [0.69, 1],
    [0.1, 1],
    [0, 1],
  ])('acerto %f → %i estrela(s)', (accuracy, stars) => {
    expect(starsFor(accuracy)).toBe(stars);
  });

  it('9 de 10 = 3 estrelas; 7 de 10 = 2; 6 de 10 = 1', () => {
    expect(starsFor(9 / 10)).toBe(3);
    expect(starsFor(7 / 10)).toBe(2);
    expect(starsFor(6 / 10)).toBe(1);
  });
});
