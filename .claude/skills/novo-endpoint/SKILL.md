---
description: Cria ou altera um endpoint da API Kotlin/Spring Boot (migração, entidade, repository, service, controller, DTOs e testes). Use quando o usuário pedir um endpoint, uma tabela nova, uma regra no backend ou mudança na sincronização.
---

# Criar um endpoint na API

Siga .claude/rules/api.md. Mostre o plano (passo 1) e espere o "ok".

1. **Plano**: método + rota, corpo de entrada e saída (JSON de exemplo), regras,
   erros possíveis e se precisa de tabela/migração nova.
2. **Migração** Flyway, se houver mudança no banco.
3. **Entidade + repository** (JPA) e **service** com a regra.
4. **DTOs** (data classes) com Bean Validation; **controller** fino.
5. **Testes**:
   - unitário do service com MockK;
   - integração com Testcontainers chamando o endpoint de verdade (MockMvc ou
     WebTestClient), incluindo um caso de erro e, se for o sync, um caso de
     evento repetido (idempotência).
6. Em `api/`: `./gradlew test`.
7. Se o front consome o endpoint, atualize o cliente em `web/src/data/api.ts` e os tipos.
8. **Resumo didático**: 3–5 linhas, destacando um recurso de Kotlin que não existe
   em Java (ex. data class, extension function, `?.let`).
