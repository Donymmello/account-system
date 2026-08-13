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

**Fase 2 — Relatórios core: Diário e Razão (13 ago, secção 18):** só leitura, deriva inteiramente de `LancamentoContabil`/`LinhaLancamento` já existentes (só lançamentos PUBLICADO entram nos relatórios). `GET /api/relatorios/diario` — lançamentos em ordem cronológica com linhas, filtráveis por `dataInicio`/`dataFim`, paginado. `GET /api/relatorios/razao` — movimentos de uma conta (`contaContabilId` obrigatório) com saldo inicial, saldo acumulado por linha e saldo final, calculados com `Decimal.js`; o sinal de cada movimento depende da natureza da conta (DEVEDORA aumenta com débito, CREDORA aumenta com crédito) — extraído como função pura `sinalMovimento` e coberto por 4 testes unitários dedicados. Protegido por `VER_RELATORIOS`, já no catálogo. Testado com `tsc` + 21 testes unitários; ainda por correr `test:integration`/smoke-test manual contra Postgres real.

**Fase 3 — Balancete, Balanço, DRE (13 ago, secção 18):** três relatórios agregados, todos sobre `sinalMovimento` + agregação em JS com `Decimal.js` (mesmo padrão do Razão, sem SQL de agregação — mais simples e sem risco de bugs sutis de `GROUP BY` com joins que eu não conseguiria testar contra Postgres real). `GET /api/relatorios/balancete` — saldo inicial + débito/crédito do período + saldo final por conta (`dataInicio`/`dataFim` opcionais), contas sem movimento omitidas. `GET /api/relatorios/balanco` — saldo acumulado (até `dataFim`, se indicada) agrupado por ATIVO/PASSIVO/PATRIMONIO_LIQUIDO, com `diferenca` = Ativo − (Passivo + PL) como conferência. `GET /api/relatorios/dre` — RECEITA/DESPESA só dentro do período pedido (`dataInicio`/`dataFim` obrigatórios, ao contrário do Balanço não é acumulado), com `resultadoLiquido`. Todos protegidos por `VER_RELATORIOS`. Testado com `tsc` + 21 testes unitários (sem testes novos dedicados — a lógica de agregação depende de dados reais em Postgres); ainda por correr `test:integration`/smoke-test manual.

**Limitação conhecida do Balanço:** o sistema ainda não gera lançamento de apuração de resultado (transferir saldo de Receita/Despesa para uma conta de PL no fecho do exercício). Por isso `diferenca` no Balanço não chega a zero sozinha — ela reflete o resultado acumulado ainda não apurado. Isto é esperado até existir um endpoint de encerramento de exercício que gere esse lançamento (hoje `fecharExercicio` só marca status, não apura resultado).

**Fase 4 — Contas Bancárias, Importação de Extratos, Reconciliação (13 ago, secção 18):** a fase mais pesada até agora.
- `ContaBancaria` — nome/banco/agência/número, ligada a uma `ContaContabil` (imutável após criação; tem de aceitar lançamento direto). Único (organizacaoId, número). CRUD: `GET/POST /api/contas-bancarias`, `GET/PUT /:id`.
- `MovimentoBancario` — linha de extrato importada: data, descrição, valor (sempre positivo) + `tipo` DEBITO/CREDITO **na mesma convenção de `LinhaLancamento`** (perspetiva da contaContabil ligada, não do extrato do banco). `conciliado`, `lancamentoContabilId` e `terceiroId` nullable.
- **Importação** (`POST /:id/importar-extrato`, Multer em memória, .csv/.xlsx até 5MB, permissão `IMPORTAR_EXTRATO`): template fixo de colunas `data` (YYYY-MM-DD), `descricao`, `valor` (**assinado**: positivo = entrada, negativo = saída — convenção do extrato, não da contaContabil). O valor assinado é convertido para DEBITO/CREDITO via `tipoParaSinal` (inverso de `sinalMovimento`, agora ambos em `src/utils/contabil.ts`), usando a natureza da contaContabil ligada. Todo o ficheiro é validado linha a linha antes de gravar (tudo ou nada, numa transação) — qualquer linha inválida aborta a importação inteira com o número da linha no erro.
- **Reconciliação**: `GET /:id/movimentos` (filtros `conciliado`/`dataInicio`/`dataFim`, paginado), `GET /:id/movimentos/:movimentoId/sugestoes` (candidatos: linhas da mesma contaContabil, mesmo valor+tipo, lançamento PUBLICADO, ainda não usadas por outro movimento conciliado, ordenadas por proximidade de data — heurística simples, sem fuzzy matching), `PATCH .../conciliar` (valida que o lançamento tem mesmo uma linha correspondente valor+tipo na contaContabil ligada antes de aceitar), `PATCH .../desconciliar`, `PATCH .../classificar` (associa/remove um `Terceiro`, independente de estar conciliado). Permissão `CONCILIAR_MOVIMENTO` em todas as ações de reconciliação.
- Permissões novas: `CRIAR_CONTA_BANCARIA`, `EDITAR_CONTA_BANCARIA`, `IMPORTAR_EXTRATO`, `CONCILIAR_MOVIMENTO` — todas no perfil CONTABILISTA.

**Limitações conhecidas da Fase 4 (deliberadas, para manter o escopo simples e verificável sem Postgres real):**
- Sem deduplicação entre importações — reimportar o mesmo ficheiro cria movimentos duplicados. Não reimportar o mesmo período; se um banco exportar um ID de transação próprio, isso dá uma chave natural para dedup no futuro.
- Só o template fixo (data/descricao/valor) é aceite — sem OFX, sem deteção de cabeçalhos alternativos.
- Sugestões de conciliação exigem valor e tipo exatamente iguais — sem tolerância a pequenas diferenças (taxas bancárias, arredondamentos) nem fuzzy matching por descrição.

Testado com `tsc` + 26 testes unitários (9 sobre `sinalMovimento`/`tipoParaSinal`, incluindo a verificação de que são inversos um do outro); toda a lógica de import/reconciliação depende de Postgres real e ainda não foi testada contra ele — recomendo `test:integration` ou smoke-test manual (criar conta bancária, importar um .csv pequeno, conciliar um movimento) antes de confiar nos números.

**Fase 5 — Gestão fina (13 ago):** endpoints de gestão pós-signup — antes só existia `signup` (cria tudo de uma vez).
- **Utilizadores** (`GERIR_USUARIOS`): `GET/POST /api/usuarios`, `GET/PUT /:id`, `PATCH /:id/desativar`, `PATCH /:id/reativar`. `convidarUsuario` cria o utilizador já dentro da organização do token (valida que o `perfilId` pertence a essa organização). Um utilizador não consegue desativar-se a si mesmo (evita lockout acidental — bloqueado mesmo se tiver GERIR_USUARIOS). `email` imutável após criação; `senha` definida diretamente pelo gestor no convite (sem fluxo de convite por e-mail/token — deliberado, fora de escopo por agora).
- **Perfis e permissões** (`GERIR_PERMISSOES`): `GET/POST /api/perfis` (listagem inclui as permissões associadas), `GET/PUT /:id`, `PUT /:id/permissoes` (substitui o conjunto inteiro, numa transação), `GET /api/perfis/permissoes` (catálogo completo, para a UI montar um seletor). Duas proteções adicionadas diretamente por causa da dívida técnica documentada abaixo: **(1)** os 4 perfis seedados no signup (ADMIN/CONTABILISTA/AUDITOR/OPERADOR) não podem ser renomeados — resolve a fragilidade do `entrarNoCliente` do Escritório, que resolve o perfil "CONTABILISTA" pelo nome; **(2)** o conjunto de permissões do perfil ADMIN não pode ser editado por este endpoint, para uma organização nunca conseguir trancar-se fora da própria gestão.
- **Organização** (`GERIR_ORGANIZACAO`): `GET/PUT /api/organizacao` — só `nome` editável; `identificador` continua imutável (é usado como chave estável fora da base de dados).

Testado com `tsc` + 26 testes unitários (sem testes novos dedicados — são todos endpoints CRUD finos sobre modelos já cobertos; a lógica nova de maior risco, o bloqueio de renomeação/edição de permissões dos perfis padrão, é validação simples de igualdade de string, não justificou um teste isolado); ainda por correr `test:integration`/smoke-test manual.

**Fase 6 — Leitura de auditoria (13 ago):** `GET /api/auditoria`, permissão `VER_AUDITORIA` (já atribuída a AUDITOR e ADMIN, nenhum seeder mudou). Filtros: `entidade`, `entidadeId`, `usuarioId`, `acao`, `dataInicio`/`dataFim` (sobre `createdAt`, já que `LogAuditoria` é append-only e não tem campo de data de negócio próprio), paginado como os outros endpoints que crescem sem limite. Cada log vem com o `usuario` (nome/email) que fez a ação incluído na resposta. Só leitura — a escrita (`registrarAuditoria`) já existia desde o módulo de lançamentos, nada mudou aí.

Com esta fase, as 6 fases planeadas no roadmap original ficam todas implementadas. Testado com `tsc` + 26 testes unitários (endpoint fino de leitura sobre um model já existente, sem lógica nova que justificasse teste dedicado); ainda por correr `test:integration`/smoke-test manual.

## Dívida técnica conhecida

**Resolvido (13 ago):** Jest + ts-jest + supertest configurados (`npm test` para unitários, `npm run test:integration` para os que exigem Postgres real). 12 testes unitários cobrindo os dois pontos mais sensíveis de segurança/correção — `validarSaldo` (débito=crédito com `Decimal.js`, incluindo o caso 0.1+0.2 que quebraria em float) e `verifyToken` (rejeita payload de JWT incompleto, o "Required" da revisão de código anterior) — mais o mapeamento de erros do Sequelize. 1 teste de integração cobrindo o invariante mais crítico do sistema: organização B nunca consegue ler dados da organização A. Como efeito colateral, ficou confirmado que `INTEGER.UNSIGNED` é mesmo ignorado sem erro no dialeto Postgres (dúvida que tinha ficado em aberto desde a fundação multi-tenant). O TOCTOU nas verificações de unicidade deixou de devolver 500 cru — agora cai no mapeamento de erros do Sequelize e devolve 409 correto.

**Resolvido (13 ago, Fase 5):** a fragilidade do `entrarNoCliente` do Escritório resolver o perfil "CONTABILISTA" pelo nome — `editarPerfil` agora bloqueia a renomeação dos 4 perfis seedados por omissão, então esse lookup deixa de poder quebrar silenciosamente por uma edição normal na UI de perfis.

**Em aberto:** os testes de integração (isolamento entre organizações e entre escritórios) só correm com Postgres real acessível (não correm no ambiente onde o código é escrito) — correr `npm run test:integration` depois de qualquer alteração a auth/tenant/escritório para confirmar que continuam verdes. Sem paginação nos listagens de conta/exercício (aceitável, são naturalmente pequenos); lançamentos já têm paginação. Cobertura de testes ainda é mínima — cobre os invariantes mais críticos, não o resto dos módulos. Acesso do pessoal de escritório a cada cliente continua um papel fixo (CONTABILISTA) — tornar isto configurável por membro/cliente exigiria RBAC próprio ao nível do escritório, que não existe ainda (o bloqueio de renomeação acima protege contra quebra acidental, não substitui essa granularidade). Sem fluxo de convite por e-mail para novos utilizadores — quem gere define a senha inicial diretamente.

## Próximas fases

Todas as 6 fases do plano original estão feitas. O que resta não é mais "fase" no mesmo sentido — é dívida técnica transversal e trabalho fora do documento de contexto original.

**Transversal — testes automatizados**
O maior risco do projeto agora: cobertura ainda é mínima (26 testes unitários, focados nos invariantes mais críticos) e nenhuma das Fases 2-6 tem `test:integration` a correr de facto contra Postgres real ainda — só verificadas por `tsc` + testes unitários neste ambiente. Prioridade antes de qualquer dado real de cliente entrar no sistema.

**Também em aberto, sem fase própria:**
- Apuração de resultado automática no fecho do exercício (transferir Receita/Despesa para PL) — hoje `fecharExercicio` só muda o status; o Balanço não bate sozinho até isto existir (ver limitação da Fase 3).
- Migrations formais (umzug/sequelize-cli) para substituir `sequelize.sync({ alter: true })` antes de dados reais de clientes.
- Dedup na importação de extratos e suporte a OFX (Fase 4).
- RBAC granular por membro de escritório, em vez do papel fixo CONTABILISTA (Fase Escritórios).
- Fluxo de convite de utilizador por e-mail (Fase 5).

**Mais tarde, fora do documento de contexto original:** CI/CD.

## Frontend MVP (13 ago)

React 19 + Vite + TypeScript + Material UI (v9), na pasta `frontend/`. Cobre só o fluxo self-service (organização normal, sem o fluxo de escritório) e as operações essenciais do dia a dia — não é a UI completa de todas as 6 fases do backend.

**Como correr:**
- Docker Compose (13 ago, recomendado): `docker compose up` na raiz sobe postgres + backend + frontend juntos. Frontend fica em `http://localhost:5173`, com o proxy `/api` do Vite a apontar para `http://backend:5000` (nome do serviço na rede do Compose, via `VITE_API_PROXY_TARGET`). `frontend/Dockerfile` segue o mesmo padrão do backend (`node:20-alpine`, `npm install`, live-reload por volume em `./frontend/src`).
- Manual: com o backend já a correr em `localhost:5000`, dentro de `frontend/`: `npm install` e depois `npm run dev`. Sem `VITE_API_PROXY_TARGET` definido, o proxy usa `http://localhost:5000` por omissão.

**Stack:** `@mui/material`/`@mui/icons-material` v9 (tema próprio em `src/theme/theme.ts` — paleta teal, propositadamente longe do "aspeto genérico de IA" com roxo/gradiente), `react-router-dom` v7, `@tanstack/react-query` v5 para todo o estado de servidor, `react-hook-form` + `zod` v3 para formulários, `axios` para o cliente HTTP.

**Arquitetura:** `api/` (cliente axios + funções por domínio, sempre a desembrulhar o envelope `{success, data}` do backend), `context/AuthContext.tsx` (sessão persistida em `localStorage`, incluindo `organizacaoId`/`perfilId` obtidos após login), `routes/ProtectedRoute.tsx`, `components/layout/AppLayout.tsx` (shell responsivo com Drawer + AppBar), `components/common/` (EmptyState/ErrorState/LoadingState/StatusChip reutilizáveis), `features/<domínio>/` (páginas + diálogos de formulário colocados juntos).

**O que está implementado:**
- Autenticação: login e signup self-service (cria organização + admin, como o backend já suportava).
- Dashboard: resumo de contas/exercícios/lançamentos com atalhos.
- Plano de Contas: listagem hierárquica, criar/editar conta.
- Exercícios Fiscais: listagem, criar (gera os 12 períodos automaticamente, como o backend já faz).
- Lançamentos: listagem, criar (formulário de partidas dobradas com validação débito=crédito no cliente, refletindo a mesma regra do backend), ver detalhe.

**Deliberadamente fora do MVP (não construído ainda):** fluxo de escritório de contabilidade, Terceiros, Relatórios (Diário/Razão/Balancete/Balanço/DRE), Contas Bancárias/importação de extrato/reconciliação, gestão de Utilizadores/Perfis, leitura de Auditoria. O backend já suporta tudo isto — falta só a UI.

**Verificado:** `tsc -b` e `vite build` (produção) ambos limpos, sem erros. Não foi feito nenhum teste end-to-end contra o backend real nem verificação de acessibilidade com ferramentas automáticas (axe) — só as práticas do `frontend-ui-engineering` aplicadas durante a escrita (labels em formulários, `role="status"`/`role="alert"`, foco por teclado, estados de loading/vazio/erro em todas as listagens).
