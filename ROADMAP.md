# Roadmap — Sistema de Contabilidade SaaS

Última atualização: 13 ago 2026. Referência: `contexto-sistema-contabilidade-saas.md` (secções entre parêntesis abaixo).

## Estado atual — feito e verificado

Ambiente: Docker Compose (`node:20-alpine` + `postgres:alpine`), `.env`/`.env.example`, healthcheck com `start_period` e `PGDATA` em subdiretório (evita o bug do `lost+found` em volumes WSL2).

**Multi-tenancy e auth (secções 5, 9, 12, 13)** — `Organizacao` como raiz do tenant; `organizacaoId` obrigatório em todos os models de negócio; `organizacaoId` só é lido do JWT verificado, nunca do body/query. `POST /auth/signup` cria organização + perfis RBAC padrão (ADMIN/CONTABILISTA/AUDITOR/OPERADOR) + utilizador admin, tudo numa transação. `POST /auth/login`. Middlewares `auth`, `tenant`, `role`, `permission`. Catálogo de permissões semeado automaticamente no arranque do servidor (idempotente).

**Núcleo contabilístico (secção 6), de ponta a ponta e testado com `curl` contra Postgres real:**
- `ContaContabil` — plano de contas hierárquico (`contaPaiId`), código único por organização, `aceitaLancamento` para distinguir contas sintéticas de analíticas.
- `ExercicioFiscal` + `PeriodoContabil` — criar um exercício gera os 12 períodos mensais automaticamente; fechar exercício exige todos os períodos fechados; período não fecha/reabre se o exercício estiver fechado.
- `LancamentoContabil` + `LinhaLancamento` — ciclo RASCUNHO → PUBLICADO → ANULADO (nunca apagado). Débito = crédito validado com `Decimal.js` (nunca float/`parseFloat`). Bloqueia contas inexistentes, inativas ou que não aceitam lançamento direto, e períodos fechados.
- `LogAuditoria` — grava `CRIAR/EDITAR/PUBLICAR/ANULAR_LANCAMENTO` dentro da mesma transação (secção 15).

**Escritórios de contabilidade (13 ago, fora do documento de contexto original):** `Escritorio` como segundo tipo de tenant, acima de `Organizacao`. Uma empresa-cliente pode ser self-service (como antes) ou gerida por um escritório (`Organizacao.escritorioId`). O JWT ganhou um discriminante `tipo` (`ORGANIZACAO` | `ESCRITORIO`) — pessoal de escritório faz login sem ficar preso a uma empresa, e usa `POST /escritorios/clientes/:id/entrar` para obter um token normal (organizacaoId + perfilId) para uma empresa-cliente específica, sempre com o nível de acesso do perfil CONTABILISTA já seedado nessa empresa (decisão consciente: papel fixo, não configurável por cliente, para já). `POST /escritorios/signup`, `POST/GET /escritorios/clientes`. Testado com `tsc` + testes unitários; o teste de integração de isolamento entre escritórios (A nunca entra num cliente de B) só corre com Postgres real.

**Fase 1 — Terceiros (13 ago, secção 18):** `Terceiro` (CLIENTE/FORNECEDOR/OUTRO), `documento` único por organização (permite múltiplos `null`). CRUD completo: `GET/POST /api/terceiros`, `GET/PUT /api/terceiros/:id`, `tipo` imutável após criação. Permissões `CRIAR_TERCEIRO`/`EDITAR_TERCEIRO` adicionadas ao catálogo e aos perfis CONTABILISTA (ambas) e OPERADOR (criar). Testado com `tsc` + 17 testes unitários; ainda por correr `test:integration` contra Postgres real.

## Dívida técnica conhecida

**Resolvido (13 ago):** Jest + ts-jest + supertest configurados (`npm test` para unitários, `npm run test:integration` para os que exigem Postgres real). 12 testes unitários cobrindo os dois pontos mais sensíveis de segurança/correção — `validarSaldo` (débito=crédito com `Decimal.js`, incluindo o caso 0.1+0.2 que quebraria em float) e `verifyToken` (rejeita payload de JWT incompleto, o "Required" da revisão de código anterior) — mais o mapeamento de erros do Sequelize. 1 teste de integração cobrindo o invariante mais crítico do sistema: organização B nunca consegue ler dados da organização A. Como efeito colateral, ficou confirmado que `INTEGER.UNSIGNED` é mesmo ignorado sem erro no dialeto Postgres (dúvida que tinha ficado em aberto desde a fundação multi-tenant). O TOCTOU nas verificações de unicidade deixou de devolver 500 cru — agora cai no mapeamento de erros do Sequelize e devolve 409 correto.

**Em aberto:** os testes de integração (isolamento entre organizações e entre escritórios) só correm com Postgres real acessível (não correm no ambiente onde o código é escrito) — correr `npm run test:integration` depois de qualquer alteração a auth/tenant/escritório para confirmar que continuam verdes. Sem paginação nos listagens de conta/exercício (aceitável, são naturalmente pequenos); lançamentos já têm paginação. Cobertura de testes ainda é mínima — cobre os invariantes mais críticos, não o resto dos módulos. Acesso do pessoal de escritório a cada cliente é um papel fixo (CONTABILISTA); tornar isto configurável por membro/cliente exigiria RBAC próprio ao nível do escritório, que não existe ainda.

## Próximas fases

Ordenadas por dependência e valor — cada fase assume as anteriores prontas.

**Fase 2 — Relatórios core: Diário e Razão**
Só leitura, deriva inteiramente de `LancamentoContabil`/`LinhaLancamento` já existentes — nenhuma escrita nova. Maior valor por menor esforço da lista.

**Fase 3 — Balancete, Balanço, Demonstração de Resultados**
Depende do Razão (Fase 2) e da classificação `tipo` (ATIVO/PASSIVO/PATRIMONIO_LIQUIDO/RECEITA/DESPESA) que `ContaContabil` já tem — só falta agregar.

**Fase 4 — Contas Bancárias, Importação de Extratos, Reconciliação**
A mais pesada: upload de ficheiros (Multer já instalado, não usado ainda), parsing de Excel (XLSX já instalado, não usado ainda), e lógica de matching para reconciliação. Depende de Terceiros (Fase 1) para classificar movimentos.

**Fase 5 — Gestão fina**
Hoje só existe `signup` (cria tudo de uma vez). Falta: convidar/editar/desativar utilizadores numa organização já existente, editar perfis e permissões pós-signup (`GERIR_USUARIOS`, `GERIR_PERMISSOES`, `GERIR_ORGANIZACAO` já existem no catálogo mas sem endpoint nenhum a usá-los).

**Fase 6 — Leitura de auditoria**
A escrita (`LogAuditoria`) já existe desde o módulo de lançamentos. Falta só `GET /api/auditoria` (filtros por entidade/utilizador/período) usando a permissão `VER_AUDITORIA`, já no catálogo.

**Transversal — testes automatizados**
Não amarrado a uma fase específica, mas o maior risco do projeto. Idealmente entra em paralelo com a Fase 1, não no fim.

**Mais tarde, fora do documento de contexto original:** frontend (React/Vite/Material UI — secção 2 já marca como "futuro"), CI/CD.
