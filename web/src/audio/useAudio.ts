import { useSyncExternalStore } from 'react';
import { playEffect } from './effects';
import { getState, play, playSequence, preload, stop, subscribe } from './engine';

/**
 * Liga o engine de áudio ao React. useSyncExternalStore é o hook para ler uma "store" que
 * vive fora do React: ele chama `subscribe` e re-renderiza quando o estado muda.
 * As funções abaixo são do módulo (não mudam entre renders), então são estáveis.
 */
export function useAudio() {
  const { status, playing } = useSyncExternalStore(subscribe, getState);
  return { status, playing, play, playSequence, stop, preload, playEffect };
}
