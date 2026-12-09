# Tônica

App pessoal para aprender teoria musical e treinar o ouvido. PWA offline-first
(`web/`) que sincroniza o progresso por uma API Kotlin (`api/`, ainda não criada).

Detalhes em [CLAUDE.md](CLAUDE.md), [docs/SPEC.md](docs/SPEC.md) e [docs/UI.md](docs/UI.md).

## Como rodar

```bash
cp .env.example .env        # ajuste a senha do banco
docker compose up -d db     # PostgreSQL local

cd web
npm install
npm run dev                 # http://localhost:5173
```

Outros comandos do front: `npm run build`, `npm run test`, `npm run lint`, `npx tsc --noEmit`.
