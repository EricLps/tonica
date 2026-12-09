import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpDown, BookOpen, Bookmark, Hash, Layers, Music, Play, TrendingUp, Waypoints } from 'lucide-react';
import { ChoiceCard } from '../../components/ChoiceCard/ChoiceCard';
import { FactList } from '../../components/FactList/FactList';
import { FeedbackSheet } from '../../components/FeedbackSheet/FeedbackSheet';
import { KeyTile } from '../../components/KeyTile/KeyTile';
import { MiniKeyboard } from '../../components/MiniKeyboard/MiniKeyboard';
import { StatTile } from '../../components/StatTile/StatTile';
import { OptionCard } from '../../components/OptionCard/OptionCard';
import { PlayButton } from '../../components/PlayButton/PlayButton';
import { Sheet } from '../../components/Sheet/Sheet';
import { SkillCard } from '../../components/SkillCard/SkillCard';
import { BackButton } from '../../components/BackButton/BackButton';
import { Button } from '../../components/Button/Button';
import { SessionCard } from '../../components/SessionCard/SessionCard';
import { StreakPill } from '../../components/StreakPill/StreakPill';
import { TopProgress } from '../../components/TopProgress/TopProgress';
import { WeekStrip } from '../../components/WeekStrip/WeekStrip';
import { useAudio } from '../../audio/useAudio';
import { chordMidi } from '../../theory/chords';
import { scaleMidi } from '../../theory/scales';
import { THEMES, useTheme, type ThemePreference } from '../../theme/useTheme';
import styles from './Galeria.module.css';

const OPCOES: ThemePreference[] = [...THEMES, 'auto'];
const DO4 = 60;
const STATUS_AUDIO = {
  idle: 'Piano ainda não carregado',
  loading: 'Carregando o piano…',
  ready: 'Piano pronto',
  error: 'Falha ao carregar os samples (confira public/samples/piano/)',
} as const;

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className={styles.secao}>
      <h2 className={styles.secaoTitulo}>{titulo}</h2>
      {children}
    </section>
  );
}

function Rotulo({ children }: { children: ReactNode }) {
  return <div className={styles.rotulo}>{children}</div>;
}

export function Galeria() {
  const { preference, theme, setPreference } = useTheme();
  const [sheetAberta, setSheetAberta] = useState(false);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const audio = useAudio();
  const { preload } = audio;

  // Baixa os samples ao abrir a galeria; o toque em si só vem depois, num clique.
  useEffect(() => {
    void preload();
  }, [preload]);

  return (
    <main className={styles.page}>
      <h1 className={styles.titulo}>Galeria de componentes</h1>
      <p className={styles.sub}>Tema ativo: {theme}</p>

      <div className={styles.temas} role="group" aria-label="Tema">
        {OPCOES.map((t) => (
          <button
            key={t}
            type="button"
            className={styles.tema}
            aria-pressed={preference === t}
            onClick={() => setPreference(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <Secao titulo="Áudio">
        <Rotulo>{STATUS_AUDIO[audio.status]}{audio.playing ? ' · tocando' : ''}</Rotulo>
        <div className={styles.linhaCentro}>
          <PlayButton
            state={audio.status === 'loading' ? 'loading' : audio.playing ? 'playing' : 'idle'}
            onClick={() => void audio.play([DO4, DO4 + 4], { mode: 'melodic', gapMs: 600 })}
          />
        </div>
        <Rotulo>piano: 3ª maior melódica (Dó → Mi) · acorde de Dó maior · escala de Dó maior</Rotulo>
        <div className={styles.linhaCentro}>
          <Button variant="secondary" onClick={() => void audio.play([DO4, DO4 + 4], { mode: 'melodic' })}>
            3ª maior
          </Button>
          <Button variant="secondary" onClick={() => void audio.play(chordMidi(DO4, 'major'), { mode: 'harmonic' })}>
            Dó maior
          </Button>
          <Button
            variant="secondary"
            onClick={() => void audio.play(scaleMidi(DO4, 'major', true), { mode: 'melodic', gapMs: 400 })}
          >
            Escala de Dó
          </Button>
          <Button variant="danger" onClick={() => audio.stop()}>
            Parar
          </Button>
        </div>
        <Rotulo>efeitos de interface (volume próprio)</Rotulo>
        <div className={styles.linhaCentro}>
          <Button variant="success" onClick={() => void audio.playEffect('correct')}>
            Acerto
          </Button>
          <Button variant="danger" onClick={() => void audio.playEffect('wrong')}>
            Erro
          </Button>
          <Button variant="secondary" onClick={() => void audio.playEffect('complete')}>
            Conclusão
          </Button>
          <Button variant="secondary" onClick={() => void audio.playEffect('star')}>
            Estrela
          </Button>
        </div>
      </Secao>

      <Secao titulo="Button">
        <Rotulo>primary · com ícone · largura total</Rotulo>
        <Button fullWidth icon={<Play fill="currentColor" strokeWidth={2.5} />}>
          Começar lição
        </Button>
        <Rotulo>secondary</Rotulo>
        <Button variant="secondary" fullWidth icon={<Bookmark size={20} strokeWidth={2.5} />}>
          Marcar pra revisar
        </Button>
        <Rotulo>white (sobre o card roxo)</Rotulo>
        <div className={styles.faixaRoxa}>
          <Button variant="white" fullWidth icon={<Play fill="currentColor" strokeWidth={2.5} />}>
            Começar sessão
          </Button>
        </div>
        <Rotulo>success · danger</Rotulo>
        <div className={styles.linha}>
          <Button variant="success">Continuar</Button>
          <Button variant="danger">Continuar</Button>
        </div>
        <Rotulo>desabilitado</Rotulo>
        <Button disabled>Verificar</Button>
      </Secao>

      <Secao titulo="BackButton">
        <div className={styles.linha}>
          <BackButton variant="back" onClick={() => {}} />
          <BackButton variant="close" onClick={() => {}} />
        </div>
      </Secao>

      <Secao titulo="TopProgress">
        {[0, 0.07, 0.6, 1].map((v) => (
          <div key={v} className={styles.linhaCentro}>
            <BackButton onClick={() => {}} />
            <TopProgress value={v} />
          </div>
        ))}
      </Secao>

      <Secao titulo="StreakPill">
        <div className={styles.linha}>
          <StreakPill days={0} />
          <StreakPill days={4} />
          <StreakPill days={128} />
        </div>
      </Secao>

      <Secao titulo="WeekStrip">
        <WeekStrip
          days={[
            { label: 'D', state: 'done' },
            { label: 'S', state: 'done' },
            { label: 'T', state: 'today' },
            { label: 'Q', state: 'future' },
            { label: 'Q', state: 'future' },
            { label: 'S', state: 'future' },
            { label: 'S', state: 'future' },
          ]}
        />
      </Secao>

      <Secao titulo="SkillCard">
        <div className={styles.grade}>
          <SkillCard skill="notas" icon={<Music size={28} strokeWidth={2.5} />} title="Notas" subtitle="Dar nome ao som" done={3} total={32} />
          <SkillCard skill="intervalos" icon={<ArrowUpDown size={28} strokeWidth={2.5} />} title="Intervalos" subtitle="Distância entre notas" done={0} total={42} />
          <SkillCard skill="acordes" icon={<Layers size={28} strokeWidth={2.5} />} title="Acordes" subtitle="Notas juntas" done={12} total={30} />
          <SkillCard skill="escalas" icon={<TrendingUp size={28} strokeWidth={2.5} />} title="Escalas" subtitle="Caminhos entre notas" done={5} total={36} />
          <SkillCard skill="graus" icon={<Hash size={28} strokeWidth={2.5} />} title="Graus" subtitle="Quem é quem no tom" done={8} total={24} />
          <SkillCard skill="harmonia" icon={<Waypoints size={28} strokeWidth={2.5} />} title="Harmonia" subtitle="Para onde a música vai" done={20} total={20} />
        </div>
      </Secao>

      <Secao titulo="ChoiceCard">
        <ChoiceCard
          icon={<BookOpen size={28} strokeWidth={2.5} />}
          title="Aprender"
          subtitle="0 de 42 lições"
        />
        <ChoiceCard
          variant="primary"
          icon={<Play size={28} strokeWidth={2.5} fill="currentColor" />}
          title="Praticar"
          subtitle="Quiz cronometrado com o que você já aprendeu"
        />
      </Secao>

      <Secao titulo="Sheet">
        <Rotulo>toque, clique fora ou aperte Esc para fechar</Rotulo>
        <Button variant="secondary" onClick={() => setSheetAberta(true)}>
          Abrir folha
        </Button>
        <Sheet open={sheetAberta} onClose={() => setSheetAberta(false)} label="Intervalos">
          <div className={styles.sheetCabecalho}>
            <span className={styles.sheetAzulejo}>
              <ArrowUpDown size={32} strokeWidth={2.5} />
            </span>
            <div>
              <div className={styles.sheetTitulo}>Intervalos</div>
              <div className={styles.sub}>Como você quer treinar?</div>
            </div>
          </div>
          <ChoiceCard
            icon={<BookOpen size={28} strokeWidth={2.5} />}
            title="Aprender"
            subtitle="0 de 42 lições"
            onClick={() => setSheetAberta(false)}
          />
          <ChoiceCard
            variant="primary"
            icon={<Play size={28} strokeWidth={2.5} fill="currentColor" />}
            title="Praticar"
            subtitle="Quiz cronometrado com o que você já aprendeu"
            onClick={() => setSheetAberta(false)}
          />
        </Sheet>
      </Secao>

      <Secao titulo="OptionCard">
        <Rotulo>estados: idle · selected · correct · wrong · dimmed</Rotulo>
        <div className={styles.grade}>
          <OptionCard label="3ª maior" shortcut="1" />
          <OptionCard label="3ª maior" shortcut="2" state="selected" />
          <OptionCard label="3ª maior" state="correct" />
          <OptionCard label="3ª menor" state="wrong" />
          <OptionCard label="4ª justa" shortcut="3" state="dimmed" />
          <OptionCard label="Sétima maior descendente" shortcut="4" />
        </div>
        <Rotulo>interativo: toque para selecionar</Rotulo>
        <div className={styles.grade}>
          {['3ª menor', '3ª maior', '4ª justa', '5ª justa'].map((op, i) => (
            <OptionCard
              key={op}
              label={op}
              shortcut={String(i + 1)}
              state={escolhida === op ? 'selected' : 'idle'}
              onClick={() => setEscolhida(op)}
            />
          ))}
        </div>
      </Secao>

      <Secao titulo="PlayButton">
        <div className={styles.linhaCentro}>
          <PlayButton />
          <PlayButton state="playing" />
          <PlayButton state="loading" />
          <PlayButton size={56} />
        </div>
        <Rotulo>idle · playing · loading · size 56</Rotulo>
      </Secao>

      <Secao titulo="FeedbackSheet">
        <Rotulo>certo</Rotulo>
        <div className={styles.moldura}>
          <FeedbackSheet result="correct" title="Isso aí" detail="Dó → Mi · 4 semitons" onContinue={() => {}} />
        </div>
        <Rotulo>errado, com Comparar</Rotulo>
        <div className={styles.moldura}>
          <FeedbackSheet
            result="wrong"
            title="Quase"
            detail="Era uma 3ª maior: Dó → Mi, 4 semitons. A menor tem 3."
            onContinue={() => {}}
            onCompare={() => {}}
          />
        </div>
        <Rotulo>errado, sem detalhe</Rotulo>
        <div className={styles.moldura}>
          <FeedbackSheet result="wrong" title="Não foi dessa vez" onContinue={() => {}} />
        </div>
      </Secao>

      <Secao titulo="KeyTile">
        <div className={styles.linhaCentro}>
          <KeyTile label="Mi" />
          <KeyTile label="Sol♯" />
        </div>
      </Secao>

      <Secao titulo="MiniKeyboard">
        <Rotulo>Dó → Mi (tocadas, roxo)</Rotulo>
        <MiniKeyboard range={[60, 71]} highlight={[60, 64]} />
        <Rotulo>sua resposta em roxo, a certa em verde (Dó → Sol♯ vs Dó → Sol)</Rotulo>
        <MiniKeyboard range={[58, 74]} highlight={[60, 68]} answer={[60, 67]} />
        <Rotulo>interativo: toque numa tecla</Rotulo>
        <MiniKeyboard range={[60, 72]} onKeyPress={(m) => void audio.play([m], { mode: 'melodic' })} />
      </Secao>

      <Secao titulo="StatTile">
        <div className={styles.tres}>
          <StatTile label="XP" value="+85" tone="sun" />
          <StatTile label="Acertos" value="8/10" tone="success" />
          <StatTile label="Tempo" value="2:14" tone="accent" />
        </div>
      </Secao>

      <Secao titulo="FactList">
        <FactList
          items={[
            ['Contando a partir do Dó: Dó, Ré, ', { em: 'Mi' }, '. Ele é o ', { em: '3º grau' }, '.'],
            ['Fica no meio do caminho entre o Dó e o Sol.'],
            ['É a nota que faz o acorde de Dó soar ', { em: 'maior' }, '.'],
          ]}
        />
      </Secao>

      <Secao titulo="SessionCard">
        <SessionCard
          title="Revisão + terças"
          body="8 revisões das suas notas fracas e 4 itens novos."
          minutes={5}
          newCount={4}
          reviewCount={8}
          onStart={() => {}}
        />
        <Rotulo>primeira vez (sem revisões)</Rotulo>
        <SessionCard
          title="Sua primeira sessão"
          body="Vamos começar pelas notas mais graves e mais agudas."
          minutes={5}
          newCount={1}
          onStart={() => {}}
        />
      </Secao>
    </main>
  );
}
