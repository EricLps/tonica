/**
 * Estrelas de uma lição (docs/SPEC.md): 3 = ≥ 90% de acerto, 2 = ≥ 70%, 1 = concluiu.
 * Concluir sempre dá pelo menos 1 estrela (é o que desbloqueia o próximo nó).
 */
export function starsFor(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.7) return 2;
  return 1;
}
