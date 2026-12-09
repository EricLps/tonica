---
paths:
  - "api/**"
---

# Regras da API (Kotlin + Spring Boot)

- Kotlin idiomático: data classes para DTOs, `val` por padrão, null-safety, sem `!!`.
  Injeção por construtor. Nada de `lateinit` em service.
- Camadas: controller (só HTTP e validação) → service (regra) → repository.
  Entidades JPA nunca saem do service; controllers devolvem DTOs.
- Migrações só por Flyway (`src/main/resources/db/migration/V<n>__descricao.sql`);
  nunca `ddl-auto=update`.
- Segredos (JWT secret, senha do banco) só por variável de ambiente; `.env.example`
  documenta as chaves.
- `/api/sync` é idempotente: evento com id repetido é ignorado (ON CONFLICT DO NOTHING).
- Erros num formato único: `{ "error": "codigo", "message": "texto" }`, com
  `@RestControllerAdvice`.
- Todo endpoint novo tem teste de integração com Testcontainers (Postgres real) e
  testes unitários de service com MockK.
- Rode `./gradlew test` antes de dizer que terminou.
