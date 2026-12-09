import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { DEFAULT_INTERVALS_CONFIG, generate } from '../exercises/intervals';
import type { Question } from '../types';
import { LessonPlayer, type LessonResult } from './LessonPlayer/LessonPlayer';
import { Resultado } from './Resultado/Resultado';

/**
 * Rota TEMPORÁRIA (/licao/teste): liga o gerador de intervalos ao LessonPlayer para testar
 * a tela. Nada é salvo. `?n=3` muda a quantidade de questões (útil para testes manuais).
 */
export function LicaoTeste() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const count = Number(params.get('n')) || DEFAULT_INTERVALS_CONFIG.count;

  const [questions, setQuestions] = useState<Question[]>(() =>
    generate({ ...DEFAULT_INTERVALS_CONFIG, count }, {}), // strength vazio: todos com a mesma força
  );
  const [result, setResult] = useState<LessonResult | null>(null);
  // `round` vira a `key` do player: uma key nova faz o React descartar o estado antigo e recomeçar.
  const [round, setRound] = useState(0);

  if (result) {
    return (
      <Resultado
        result={result}
        onContinue={() => navigate('/')}
        onReviewMistakes={(wrong) => {
          setQuestions(wrong);
          setResult(null);
          setRound((r) => r + 1);
        }}
      />
    );
  }

  return (
    <LessonPlayer
      key={round}
      questions={questions}
      title="Intervalos"
      onFinish={setResult}
      onExit={() => navigate('/')}
    />
  );
}
