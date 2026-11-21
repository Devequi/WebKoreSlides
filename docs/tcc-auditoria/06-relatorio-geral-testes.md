# Relatório geral de testes do WebKore

## 1. Resumo executivo

Em 20/11/2026 foram identificadas **167 unidades de verificação automatizada do WebKore**, segundo a convenção explicitada abaixo. Foram efetivamente executadas **90: 89 aprovadas e 1 reprovada**. São 89 casos do runner Node (88 aprovados e 1 reprovado) e um script de inspeção do build existente (aprovado). O build novo também compilou, mas é uma verificação de compilação separada, não um caso adicional nesse total.

A falha está em `tests/api-startup.test.js`: o teste espera tratamento amigável de porta ocupada, mas o processo termina com MODULE_NOT_FOUND porque `server/indice.js` está ausente. O mesmo arquivo é o destino de `npm run api`. As regras de aplicação estão em `server/src/aplicativo.js`, importado diretamente pelos testes sem banco; isso explica ser possível aprovar esses testes e ainda ter inicialização convencional incompleta.

A tentativa de `qa/ct20/run.mjs --security` falhou no preflight por MySQL inacessível em localhost:3306, antes de criar banco temporário. Seus testes funcionais não começaram: são **não executados**, sem contabilizar o preflight como reprovação de 20 ou de 35 casos. Nenhum dado do banco principal foi consultado ou alterado pela suíte. As 77 unidades restantes do inventário não foram executadas nesta análise. Resultados históricos são evidência separada e não entram no total de aprovações atuais.

## 2. Metodologia e critérios

Foram examinados manifestos, imports, acesso ao Prisma, criação/limpeza de fixtures, controles de isolamento, asserções, catálogo CT20, relatórios JSON existentes e documentos dos dois projetos. O código foi consultado antes da execução. Não foram rodados seed, migration, reset ou integração diretamente sobre o banco configurado. A única tentativa integrada usou o executor que gera um nome novo de banco e valida sua remoção; a URL foi verificada como MySQL local e o modo como não produção, sem publicar credenciais.

Uma unidade contável é: um `test(...)` registrado pelo Node; um caso CT; um `check(...)` nomeado de segurança; um teste de interface de segurança; um cenário numerado QA40; ou um script de integração/inspeção sem runner por caso, contado como um **grupo indivisível**. O denominador inclui testes/grupos com escopos diferentes e não representa uma medida homogênea de cobertura. Não foram contadas asserções internas, etapas de um mesmo script, fixtures JSX/HTML, capturas isoladas ou relatórios consolidados como novos testes. As sete etapas cumulativas de integration-check.js formam um único grupo, não sete execuções novas. O build é registrado como verificação adicional, fora do denominador de casos.

Estados: **Aprovado** = executado e concluído com sucesso; **Reprovado** = executado e falhou; **Não executado** = identificado e não concluído como execução funcional nesta auditoria; **Resultado histórico** = registro anterior sem reexecução correspondente; **Não verificável** = ausência de evidência suficiente. Um caso pode ter resultado histórico e continuar não executado nesta análise.

## 3. Ambiente e comandos

- Windows, PowerShell; Node.js v24.13.1 e npm 11.8.0. Manifestos exigem Node >=22.12.0. Bibliotecas instaladas estão em [versoes.json](evidencias/versoes.json); não houve atualização de dependências.
- Aplicação original: `C:/Users/felip/Downloads/WebKore - Copia`. Documentação gerada no projeto WebKoreSlides atual. MySQL configurado é local; serviço inacessível durante o preflight. Não se aferiram versão, parâmetros ativos, privilégios reais ou migrations aplicadas no servidor.
- Suíte Node: `node --test --test-reporter=tap` com lista explícita dos 20 arquivos `tests/*.test.js`, ordenados por nome. A enumeração evita incluir scripts legados com escrita em banco. Log integral: [webkore-node-test.tap](evidencias/webkore-node-test.tap).
- Inspeção do build: `node tests/build-output-check.js`, exit 0; examina o `dist/` que já existia, não o novo diretório de compilação. [Registro](evidencias/webkore-build-output-check.txt) vazio corresponde ao comportamento silencioso de sucesso; o exit 0 foi observado pela execução da ferramenta.
- Compilação: `npm run build -- --outDir C:/Users/felip/Downloads/WebkoreSlides/docs/tcc-auditoria/evidencias/build-webkore`, exit 0. `dist/` do produto foi preservado. [Log](evidencias/webkore-build.txt). O artefato temporário teve inventário de hashes preservado e foi removido após a verificação para não duplicar o produto dentro da documentação.
- Integração: `WEBKORE_TEST_BROWSER_CHANNEL=chrome` e `node qa/ct20/run.mjs --security`, exit 1 no preflight. [Log](evidencias/webkore-security-run.txt) e [JSON do executor](evidencias/webkore-ct20-preflight-atual.json). Nenhum servidor de API ou navegador integrado chegou a iniciar nesse fluxo.

## 4. Inventário consolidado do sistema

| Conjunto | Unidades identificadas | Executadas agora | Aprovadas | Reprovadas | Não executadas agora |
|---|---:|---:|---:|---:|---:|
| 20 arquivos tests/*.test.js | 89 | 89 | 88 | 1 | 0 |
| tests/build-output-check.js | 1 | 1 | 1 | 0 | 0 |
| CT-01 a CT-20 | 20 | 0 | 0 | 0 | 20 |
| qa/ct20/security-check.mjs | 12 | 0 | 0 | 0 | 12 |
| qa/ct20/security-ui.cases.mjs | 3 | 0 | 0 | 0 | 3 |
| tests/scenarios-40.js | 40 | 0 | 0 | 0 | 40 |
| tests/integration-check.js | 1 grupo | 0 | 0 | 0 | 1 |
| tests/position-integration-check.js | 1 grupo | 0 | 0 | 0 | 1 |
| **Total WebKore** | **167** | **90** | **89** | **1** | **77** |

`npm run build` foi aprovado como compilação adicional. Não há cálculo de cobertura de linhas, branches, taxa global de qualidade, SLA ou capacidade simultânea. Executar nove dezenas de casos não significa cobrir nove dezenas de funcionalidades independentes.

### 4.1 Arquivos Node — tipo, objetivo e resultado

As verificações puras são unitárias; `athlete-components.test.js` usa renderização React estática via Vite SSR e não automação de cliques em navegador. `api.test.js` substitui consultas Prisma por funções de teste para os caminhos exercitados; suas recusas de seed ocorrem antes de acessar o banco. `security-config.test.js` usa HTTP real de loopback e entradas recusadas antes da persistência. `session.test.js` usa fetch/armazenamento simulados. `api-startup.test.js` abre listener temporário e executa processo filho para verificar conflito de porta.

O resultado esperado de cada caso é o comportamento expresso no nome e nas asserções do arquivo indicado. O resultado obtido é o registrado no TAP atual. A lista individual preserva nomes e linhas para inspeção direta.

| Arquivo | Casos | Aprovados | Reprovados | Escopo |
|---|---:|---:|---:|---|
| `api-startup.test.js` | 1 | 0 | 1 | Inicialização de processo e porta ocupada. |
| `api.test.js` | 3 | 3 | 0 | Health, JWT/autorizações de atleta sem banco e bloqueios seguros do seed. |
| `athlete-components.test.js` | 19 | 19 | 0 | Renderização estática de lobbies, perfis, avaliações, históricos e estados vazios. |
| `athlete-highlights.test.js` | 4 | 4 | 0 | Destaque recente, ranking consolidado, empates e validade dos registros. |
| `athlete-performance.test.js` | 9 | 9 | 0 | Presença, médias, critérios, lacunas e filtros de evolução individual. |
| `athlete-search.test.js` | 2 | 2 | 0 | Busca local por nome normalizada. |
| `birth-date.test.js` | 4 | 4 | 0 | Datas civis, idade, bissextos, São Paulo e formato de transporte. |
| `coach-performance.test.js` | 5 | 5 | 0 | Agregação coletiva, separação de funções, medidas e contagem de atletas. |
| `contracts.test.js` | 1 | 1 | 0 | PATCH de vínculo e normalização dos contratos. |
| `individual-evolution.test.js` | 4 | 4 | 0 | Critérios/ids históricos, perfis, quantidades e estatísticas no painel individual. |
| `last-training.test.js` | 2 | 2 | 0 | Último treino, escopo de equipe e ausência de notas. |
| `navigation.test.js` | 4 | 4 | 0 | URLs e restrições de perfis, equipes e registros. |
| `position-evaluations.test.js` | 15 | 15 | 0 | Notas ponderadas históricas e aritméticas novas, snapshots, estatísticas, medidas e rankings. |
| `positions.test.js` | 2 | 2 | 0 | Posições de futsal e texto livre de outras modalidades. |
| `pwa-retirement.test.js` | 2 | 2 | 0 | Remoção seletiva de worker/cache legado, sem registrar PWA novo. |
| `ratings.test.js` | 1 | 1 | 0 | Notas legadas, aliases, zero e atualização parcial. |
| `reports.test.js` | 1 | 1 | 0 | Escape CSV e neutralização de fórmulas. |
| `security-config.test.js` | 2 | 2 | 0 | Configuração de produção, origens, limites e erros JSON sem banco. |
| `session.test.js` | 7 | 7 | 0 | Autenticação/restauração no cliente, respostas inválidas, cancelamento e cache legado. |
| `team-evolution.test.js` | 1 | 1 | 0 | Transformação da evolução coletiva e escala dos gráficos. |

### 4.2 Casos Node individualizados

| Arquivo e linha | Objetivo/resultado esperado do caso | Resultado atual |
|---|---|---|
| `tests/api-startup.test.js:7` | API explica porta ocupada, encerra com falha e preserva o processo existente | Reprovado |
| `tests/api.test.js:11` | API preserva health, respostas 401 e restrições do perfil atleta sem acessar o banco | Aprovado |
| `tests/api.test.js:95` | seed recusa execução sem senha configurada antes de acessar o banco | Aprovado |
| `tests/api.test.js:105` | limpeza exige modo teste e fixtures são bloqueadas em produção antes de acessar o banco | Aprovado |
| `tests/athlete-components.test.js:40` | elenco sem ID não abre o primeiro atleta e treino individual não mistura outros treinos | Aprovado |
| `tests/athlete-components.test.js:60` | lobbies compartilham estrutura ampla, separam criação/entrada e preservam ações por perfil | Aprovado |
| `tests/athlete-components.test.js:81` | gráficos, resumo, histórico e critérios usam clique no card sem controles antigos | Aprovado |
| `tests/athlete-components.test.js:98` | posição usa select de quatro opções, carrega seleção salva e preserva valor antigo no aviso | Aprovado |
| `tests/athlete-components.test.js:112` | perfil abre com edição recolhida e exibe a identificação e os indicadores | Aprovado |
| `tests/athlete-components.test.js:124` | perfil de linha soma as medidas configuradas do atleta e distingue zero de ausências | Aprovado |
| `tests/athlete-components.test.js:155` | Atletas organiza evolução e estatísticas antes do histórico resumido | Aprovado |
| `tests/athlete-components.test.js:176` | gráfico distingue nenhum treino de treinos sem notas e lista critérios configurados | Aprovado |
| `tests/athlete-components.test.js:185` | resumo mantém quatro indicadores mesmo sem avaliações | Aprovado |
| `tests/athlete-components.test.js:192` | resumo diferencia crescimento, estabilidade e dados insuficientes | Aprovado |
| `tests/athlete-components.test.js:202` | uma única avaliação mostra aviso e nota zero na tabela sem inventar evolução | Aprovado |
| `tests/athlete-components.test.js:210` | dashboard do treinador usa gráfico compartilhado e distingue equipe sem notas | Aprovado |
| `tests/athlete-components.test.js:222` | último treino mostra destaque da sessão e melhor atleta ocupa um card independente | Aprovado |
| `tests/athlete-components.test.js:261` | perfil pessoal do treinador funciona sem equipes e não existe nas configurações da equipe | Aprovado |
| `tests/athlete-components.test.js:276` | atleta usa a mesma página pessoal, sem vínculo esportivo, e Perfil fica ativo no menu | Aprovado |
| `tests/athlete-components.test.js:293` | formulários de futsal exibem critérios e estatísticas da função automaticamente | Aprovado |
| `tests/athlete-components.test.js:307` | configuração exibe somente um dos dois perfis e separa tipos sem pesos | Aprovado |
| `tests/athlete-components.test.js:320` | revisão inicia em 5, mantém pendências explícitas e oculta avaliação de ausentes | Aprovado |
| `tests/athlete-components.test.js:342` | histórico aberto oferece recolhimento e mantém somente a avaliação individual e o salvamento | Aprovado |
| `tests/athlete-highlights.test.js:10` | destaque recente e melhor atleta consolidado usam históricos separados e isolam equipe | Aprovado |
| `tests/athlete-highlights.test.js:27` | empates usam quantidade de avaliações, presença e ordem estável sem mutar dados | Aprovado |
| `tests/athlete-highlights.test.js:36` | notas parciais têm peso por treino; zero é válido, notas inválidas e ausentes não competem | Aprovado |
| `tests/athlete-highlights.test.js:47` | estados vazios e registros inconsistentes não inventam destaque nem quebram resumo | Aprovado |
| `tests/athlete-performance.test.js:9` | gráfico ignora faltas entre avaliações e mantém presença, histórico e nota zero | Aprovado |
| `tests/athlete-performance.test.js:24` | faltas não geram pontos mesmo com notas salvas; presença sem avaliação mantém lacuna | Aprovado |
| `tests/athlete-performance.test.js:37` | serialização não inventa notas quando a avaliação ou um critério não existe | Aprovado |
| `tests/athlete-performance.test.js:43` | resumo preserva zeros, ignora notas ausentes e compara apenas o mesmo critério | Aprovado |
| `tests/athlete-performance.test.js:57` | estados vazio, único, datas iguais e critérios sem comparação não geram tendência | Aprovado |
| `tests/athlete-performance.test.js:68` | períodos usam datas civis, incluem o limite e isolam equipe e atleta | Aprovado |
| `tests/athlete-performance.test.js:77` | transformação do gráfico preserva treinos repetidos, zeros, lacunas e nomes especiais | Aprovado |
| `tests/athlete-performance.test.js:94` | médias parciais mantêm peso por avaliação e tendências distinguem falta de dados de queda | Aprovado |
| `tests/athlete-performance.test.js:113` | remover critério mantém treinos e remove sua série sem reaproveitar notas de outro critério | Aprovado |
| `tests/athlete-search.test.js:12` | busca ignora acentos, caixa e espaços nas extremidades e preserva a ordem | Aprovado |
| `tests/athlete-search.test.js:20` | busca vazia mantém a lista e nenhuma correspondência não altera os atletas | Aprovado |
| `tests/birth-date.test.js:8` | idade considera aniversário, virada do ano e recém-nascidos | Aprovado |
| `tests/birth-date.test.js:20` | 29/02 completa aniversário em 01/03 em anos comuns e 29/02 em bissextos | Aprovado |
| `tests/birth-date.test.js:29` | validação rejeita datas inexistentes, futuras, timestamps e formatos ambíguos | Aprovado |
| `tests/birth-date.test.js:41` | data civil usa São Paulo; Prisma recebe UTC e o JSON mantém o mesmo dia | Aprovado |
| `tests/coach-performance.test.js:7` | média coletiva exclui notas ausentes, preserva zero e mantém peso por registro | Aprovado |
| `tests/coach-performance.test.js:26` | treinos vazios não inventam notas nem evolução; datas repetidas continuam separadas | Aprovado |
| `tests/coach-performance.test.js:40` | gráfico por função preserva a nota final e separa critérios com o mesmo nome | Aprovado |
| `tests/coach-performance.test.js:58` | medidas do perfil somam contagens observadas e preservam zero por função | Aprovado |
| `tests/coach-performance.test.js:75` | perfil profissional conta atletas únicos aprovados somente nas equipes do treinador | Aprovado |
| `tests/contracts.test.js:7` | contratos compartilhados preservam campos omitidos, zero, vínculo e modalidades | Aprovado |
| `tests/individual-evolution.test.js:13` | média usa as regras salvas e compara apenas avaliações válidas dentro do período | Aprovado |
| `tests/individual-evolution.test.js:35` | futsal mantém perfis separados e acompanha o mesmo critério após renomeação | Aprovado |
| `tests/individual-evolution.test.js:70` | goleiro distingue medidas de perfil de estatísticas com nomes iguais e mantém o histórico | Aprovado |
| `tests/individual-evolution.test.js:102` | outras modalidades preservam critérios e contagens do histórico legado | Aprovado |
| `tests/last-training.test.js:6` | último treino usa somente a equipe e a data mais recente, com médias próprias em /10 | Aprovado |
| `tests/last-training.test.js:20` | último treino distingue ausência de registros e notas de valores zero | Aprovado |
| `tests/navigation.test.js:12` | URLs representam perfis, equipes e registros sem estado temporário | Aprovado |
| `tests/navigation.test.js:30` | URLs inválidas, equipes alheias e registros de outra equipe são rejeitados | Aprovado |
| `tests/navigation.test.js:48` | Meu Perfil tem uma única rota, sem equipe ou perfil de usuário na URL | Aprovado |
| `tests/navigation.test.js:63` | registro removido nunca seleciona silenciosamente outra equipe ou outro registro | Aprovado |
| `tests/position-evaluations.test.js:16` | weighted score uses every weight and accepts zero, ten and decimal scores | Aprovado |
| `tests/position-evaluations.test.js:23` | profiles validate sum, duplicate names, missing criteria and nonpositive weights | Aprovado |
| `tests/position-evaluations.test.js:27` | position-specific defaults do not apply to other sports; configuration stays team-specific | Aprovado |
| `tests/position-evaluations.test.js:37` | goalkeeper observations validate consistency and preserve unknown versus zero | Aprovado |
| `tests/position-evaluations.test.js:43` | ratios avoid zero divisions and aggregate paired observations rather than averages of percentages | Aprovado |
| `tests/position-evaluations.test.js:54` | partial goalkeeper data counts only reported values and complete positive-denominator pairs | Aprovado |
| `tests/position-evaluations.test.js:73` | weight changes and position changes cannot rewrite evaluation snapshots | Aprovado |
| `tests/position-evaluations.test.js:84` | legacy evaluations keep original scores without invented criteria or ranking eligibility | Aprovado |
| `tests/position-evaluations.test.js:92` | rankings separate roles, enforce minimum and deterministic ties, and ignore invalid records | Aprovado |
| `tests/position-evaluations.test.js:102` | dashboards and reports use weighted final scores and export historical context | Aprovado |
| `tests/position-evaluations.test.js:119` | new evaluations use only qualitative criteria and preserve their IDs and names on edit | Aprovado |
| `tests/position-evaluations.test.js:133` | two independent profiles enforce four criteria per type and stable IDs | Aprovado |
| `tests/position-evaluations.test.js:151` | quantities accept zero and counts above ten, reject another profile and never affect grade | Aprovado |
| `tests/position-evaluations.test.js:160` | old records without a modality snapshot keep the legacy editing contract | Aprovado |
| `tests/position-evaluations.test.js:172` | backend rejects a mismatched position and profile even with valid grade names | Aprovado |
| `tests/positions.test.js:6` | Futsal normaliza modalidade e permite somente as quatro posições | Aprovado |
| `tests/positions.test.js:19` | outras modalidades mantêm texto livre e PATCH parcial preserva posição antiga | Aprovado |
| `tests/pwa-retirement.test.js:7` | desativação remove somente worker e caches do WebKore, sem registrar outro | Aprovado |
| `tests/pwa-retirement.test.js:25` | worker de transição assume o controle, desregistra e nunca intercepta fetch | Aprovado |
| `tests/ratings.test.js:6` | notas zero, dez, ausência, aliases e PATCH parcial preservam o contrato | Aprovado |
| `tests/reports.test.js:5` | exportação CSV escapa aspas e impede fórmulas em nomes controlados pelo usuário | Aprovado |
| `tests/security-config.test.js:9` | produção recusa segredo fraco, CORS ausente ou inseguro e proxy irrestrito | Aprovado |
| `tests/security-config.test.js:36` | API aplica limites, CORS, headers e erros JSON controlados sem acessar banco | Aprovado |
| `tests/session.test.js:23` | falha de rede não autentica, não cadastra conta local e não restaura cache | Aprovado |
| `tests/session.test.js:36` | sessão exige API, preserva nascimento, persiste apenas token e trata erros HTTP | Aprovado |
| `tests/session.test.js:54` | resposta antiga com 401 não apaga o token de outra sessão | Aprovado |
| `tests/session.test.js:65` | sessão incompleta ou cadastro sem nascimento não persistem autenticação | Aprovado |
| `tests/session.test.js:77` | cadastro e login só autenticam após resposta completa, perfil correto e sem cancelamento | Aprovado |
| `tests/session.test.js:92` | cliente rejeita JSON inválido, respeita cancelamento e não usa cache HTTP | Aprovado |
| `tests/session.test.js:104` | transição limpa somente cache da API, preservando token, preferências, base e fila legadas | Aprovado |
| `tests/team-evolution.test.js:5` | evolução da equipe preserva cálculos e escalas, zero, máximos, datas e registros vazios | Aprovado |


### 4.3 Casos CT20 — interface, API, banco e regras

Todos os casos abaixo estão **não executados nesta análise**, pois o preflight não alcançou o banco temporário. `qa/ct20/catalogue.mjs` descreve a intenção; `webkore.cases.mjs` contém as asserções reais. A palavra “segurança” no título não equivale a pentest completo. Resultado histórico separado na seção 6. O catálogo integral, incluindo entradas, pré-condições e passos, foi copiado em [catalogo-ct20.json](evidencias/catalogo-ct20.json).

| Caso | Funcionalidade/tipo | Objetivo | Resultado esperado |
|---|---|---|---|
| CT-01 | Cadastro de usuário — API + MySQL | Cadastrar treinador e atleta com dados válidos. | Contas persistidas com perfis e nascimento corretos, senha com hash e sem hash na resposta. |
| CT-02 | Login automático após cadastro — Ponta a ponta | Autenticar e redirecionar os dois perfis sem outro login. | JWT válido e área inicial correspondente a cada perfil, sem repetir credenciais. |
| CT-03 | Credenciais inválidas — Interface + API | Impedir login com senha incorreta ou perfil diferente. | Login rejeitado, nenhum token persistido e recurso protegido responde 401. |
| CT-04 | Persistência e encerramento da sessão — Ponta a ponta + API | Restaurar sessão no reload e revogar a sessão no servidor ao sair. | Reload preserva sessão; logout remove token e bloqueia UI. JWT copiado é rejeitado após logout por revogação persistida; expiração e exclusão também bloqueiam o acesso. |
| CT-05 | Perfil pessoal independente — Ponta a ponta + API | Exibir e editar somente a própria conta sem equipe. | Perfil correto sem teamId; edição própria persistida; nenhum dado da outra conta exposto. |
| CT-06 | Criação de equipe — Ponta a ponta + MySQL | Vincular a equipe criada ao treinador autenticado. | Equipe real criada com código de acesso e coachId correto. |
| CT-07 | Entrada por código — API + MySQL | Criar solicitação pendente por código válido. | Um único vínculo PENDING; código inválido rejeitado sem novo vínculo. |
| CT-08 | Aprovação e rejeição — API + MySQL | Aplicar corretamente as duas decisões do treinador. | Status persistidos; somente atleta aprovado acessa treinos da equipe. |
| CT-09 | Permissões entre equipes — API + MySQL | Isolar equipes de dois treinadores. | Todas as tentativas negadas e registros alheios intactos. |
| CT-10 | Saída de equipe — API + MySQL | Remover vínculo preservando histórico esportivo. | Vínculo removido, histórico preservado e acesso anterior revogado. |
| CT-11 | Criação de treino — API + MySQL | Associar treino e participantes à equipe autorizada. | Treino e registros persistidos na equipe correta; criação inválida não deixa registros parciais. |
| CT-12 | Registro de presença — API + MySQL | Persistir presença e ausência sem apagar avaliação histórica. | Booleanos persistidos, notas históricas preservadas e avaliações novas de ausente rejeitadas. |
| CT-13 | Nota inicial automática — Interface + MySQL | Mostrar 5 como rascunho sujeito à revisão, sem gravar automaticamente. | Notas iniciais 5 visíveis; nenhuma avaliação no banco antes de revisão e salvamento. |
| CT-14 | Edição e salvamento — Ponta a ponta + MySQL | Salvar notas, medidas e presença de vários atletas. | Notas e medidas persistidas, médias 5,75 e 5,25, ausência sem nota nova e dados preservados no reload. |
| CT-15 | Expansão e fechamento — Ponta a ponta | Alternar dois treinos preservando rascunhos e navegação. | Expansão e recolhimento corretos; campos não fecham painel; rascunho preservado e URL válida. |
| CT-16 | Linha e Goleiro — Interface + API | Aplicar critérios específicos de cada posição. | Cada atleta recebe somente seus critérios; API rejeita critério incompatível sem gravar. |
| CT-17 | Quantitativos opcionais — Unitário + API | Distinguir ausência de dados, zero e denominador inválido. | Sem porcentagens inventadas: dados ausentes ou denominador zero produzem null; zero observado é preservado. |
| CT-18 | Médias e desempenho — Unitário + interface + API | Conferir fórmulas contra resultados numéricos conhecidos. | Média coletiva 8, presença 50%, soma observada 5 e ponderação histórica preservada. |
| CT-19 | Proteção de rotas e IDs — Interface + API + MySQL | Bloquear acesso anônimo, escalada de perfil e manipulação de IDs. | 401/403/404 conforme contrato, UI bloqueada e identidades/recursos intactos. |
| CT-20 | Navegação e responsividade — Ponta a ponta | Garantir páginas acessíveis e sem overflow em quatro resoluções. | Sem erro de JavaScript, overflow horizontal ou textos de cards cortados; menu e destinos utilizáveis. |


### 4.4 Verificações de segurança separadas

Arquivo `qa/ct20/security-check.mjs`: integração HTTP/MySQL sobre banco isolado; os 12 checks abaixo exigem os resultados descritos pelos respectivos nomes. Estado atual de todos: **Não executado**. O JSON histórico confirma 12 aprovações anteriores, sem nova execução.

1. Cadastro autentica e mantém sessão válida sem vazar hash.
2. Endpoints protegidos rejeitam ausência de autenticação.
3. Assinatura adulterada, expiração, algoritmo, issuer, audience e claims inválidos são rejeitados.
4. Logout revoga cópia do JWT, persiste em outra instância e preserva outra sessão.
5. Troca de senha invalida todas as sessões e tokens emitidos com versão anterior.
6. Outro treinador e atleta não podem editar ou excluir equipe alheia.
7. Vínculo pendente não concede leitura de treinos nem funções administrativas.
8. Campos privilegiados e identidade de terceiros não são alteráveis.
9. Objetos malformados, identificadores e presença inválida retornam erro controlado.
10. CORS bloqueia origem externa e aceita somente origem configurada; headers e limite de corpo ativos.
11. Rate limit real responde 429 com Retry-After.
12. Exclusão da conta remove sessões e invalida cópias do JWT.

Arquivo `qa/ct20/security-ui.cases.mjs`: três testes Playwright da interface, todos **Não executados** nesta análise:

1. SEC UI — troca de senha exige senha atual e conduz a novo login.
2. SEC UI — falha de rede no logout permite tentar novamente sem fingir revogação.
3. SEC UI — conteúdo HTML no perfil é exibido como texto após persistência.

### 4.5 Scripts de integração, QA40 e instrumentos manuais

`tests/integration-check.js`: um grupo cumulativo selecionado pelo parâmetro de estágio (1 a 7). Exercita cadastro, sessão, equipes, critérios, histórico, permissões, métricas opcionais, autorização e conflitos/rollback. Resultado esperado: asserções concluídas, fixtures removidas e digest das tabelas preexistentes preservado. **Não executado** diretamente porque usa DATABASE_URL, consulta todas as tabelas e cria/remove fixtures; a execução segura prevista pelo runner integrado foi impedida no preflight.

`tests/position-integration-check.js`: um grupo HTTP/MySQL de snapshots, posição, perfis, estatísticas, relatórios e isolamento entre equipes. Resultado esperado: regras e persistência coerentes, limpeza das fixtures e preservação dos registros anteriores. **Não executado**, pelo mesmo critério de isolamento. O código contém contrato de compatibilidade legado e deve ser reavaliado contra os perfis versão 2 antes de se presumir aprovação.

`tests/scenarios-40.js`: 40 cenários numerados, todos **Não executados** nesta análise. O script exige banco local não produtivo, mas isso não garante ausência de dados importantes; consulta registros existentes e modifica fixtures no banco configurado, sem criar banco separado por si só. Algumas premissas são legadas: usa critérios padrão antigos para futsal sem posição definida, e o cenário 11 espera PATCH /trainings/:id para editar data, rota inexistente no código atual. Não se atribui reprovação atual sem execução; registra-se incompatibilidade estática da intenção do teste. Os cenários identificados são:

| Cenário | Objetivo declarado | Situação atual |
|---|---|---|
| QA40-01 | Atleta sem treino | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-02 | Primeiro treino | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-03 | Média de dois atletas | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-04 | Remover atleta sem treino | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-05 | Remover atleta com vários treinos | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-06 | Remover único atleta | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-07 | Remover atleta de maior nota | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-08 | Transferência por saída e entrada | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-09 | Editar nota 5 para 9 | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-10 | Editar 8 para 8 | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-11 | Editar data de treino | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-12 | Excluir treino intermediário | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-13 | Excluir treino recente | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-14 | Excluir todos os treinos | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-15 | Editar várias vezes | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-16 | Alterar nome do atleta | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-17 | Alterar informações pessoais | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-18 | Treino com três critérios | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-19 | Adicionar quarto critério depois dos treinos | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-20 | Excluir critério utilizado | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-21 | Renomear critério | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-22 | Editar um único critério | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-23 | Critério sem nota | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-24 | Nota fora da escala | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-25 | Alterar vários critérios | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-26 | Dois treinos no mesmo dia | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-27 | Inserir treino anterior | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-28 | Meses e anos diferentes | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-29 | Notas iguais | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-30 | Crescimento | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-31 | Oscilação | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-32 | Apenas um treino | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-33 | Cem treinos | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-34 | Filtro sem resultados | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-35 | Treinador altera e atleta consulta novamente | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-36 | Mesmo treino nas duas contas | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-37 | Novo treino com atleta conectado | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-38 | Persistência depois de editar | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-39 | API falha durante edição | Não executado; conferir contrato vigente antes da execução isolada. |
| QA40-40 | Troca de conta e equipe | Não executado; conferir contrato vigente antes da execução isolada. |


`tests/qa-browser.html/.jsx`, `position-ui.html/.jsx` e `cards-preview.html/.jsx` são páginas/instrumentos de QA e visualização, sem runner independente com inventário de casos aprovados. O primeiro simula HTTP para falhas determinísticas e coleção de 100 pontos; o segundo usa fixtures e cálculo ponderado no harness; o terceiro serve à inspeção de cartões. **Não executados** nesta análise e sem unidades adicionais no total. Não equivalem a fluxos reais sobre banco. `tests/consolidate-qa40.js` agrega arquivos `Documentação/qa-40/` e exige executionRun correspondente; não é novo teste e seus arquivos de entrada não foram localizados nesta cópia.

## 5. Resultado da execução e falha atual

A saída Node registra 89 testes, 88 pass, 1 fail, zero skipped/cancelled/todo, duração de aproximadamente 11,4 segundos. O caso reprovado é o teste de inicialização; a assertiva esperava a expressão “já está em uso”, mas recebeu erro de módulo ausente. Não se trata de uma porta ocupada pelo usuário nem de falha de autenticação. Não houve correção nesta tarefa, em respeito ao escopo exclusivo de análise e documentação.

O build de produção do frontend original compilou em diretório separado. Isso confirma transformação e empacotamento dos módulos alcançados pelo build; não confirma execução funcional do backend, conexão com MySQL ou correção de todos os cálculos. O script build-output-check aprovado inspeciona a ausência de artefatos PWA e registro de service worker no `dist/` preexistente. Seu escopo é explicitamente diferente da compilação nova.

## 6. Resultados históricos e regressões

Foram encontrados 11 JSON de execuções CT20 sob `test-results/ct20/runs/`. Cinco registram 20 aprovações; um registra 19 aprovações e uma falha; cinco não registram casos executados. Não se somam tentativas repetidas como testes novos. A execução com falha é `webkore_ct20_e23225bb57754bbfbf8a29ea17975556`, em 19/11/2026 00:57:02 UTC, com reprovação CT-20 por não localizar o heading “Resumo de desempenho” no prazo do teste. Execuções posteriores registram CT20 completo aprovado, incluindo a de 19/11/2026 16:56:30 UTC. Isso demonstra resultados distintos em contextos históricos, sem prova de que as mesmas versões de fonte estejam em todas as execuções. Datas UTC são mantidas como constam nos arquivos; para apresentação civil no Brasil, considerar UTC−3.

Resumo dos arquivos efetivamente encontrados:

| Execução histórica | Data UTC | Aprovados registrados | Reprovados registrados | Observação |
|---|---|---:|---:|---|
| `webkore_ct20_1ac57331ed124ee3b19441068a1e08bd` | 2026-11-19T16:01:03.870Z | 20 | 0 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_2cee1ec057f44c9d839cae23b990710b` | 2026-11-19T16:50:29.375Z | 0 | 0 | Sem execução funcional registrada. |
| `webkore_ct20_3f0b8b8b4f6a4c0b8651bb388457584d` | 2026-11-19T16:55:21.802Z | 0 | 0 | Sem execução funcional registrada. |
| `webkore_ct20_463da257b0654839870ce85e67a96fa7` | 2026-11-19T15:57:11.441Z | 20 | 0 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_58c4de1c164849d1904f610d14191c06` | 2026-11-19T17:00:21.974Z | 0 | 0 | Sem execução funcional registrada. |
| `webkore_ct20_804e0f34ff2d460ab48f149f3dc876db` | 2026-11-19T01:01:35.023Z | 20 | 0 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_8b30e9949a80464c9905eb60983143fd` | 2026-11-19T16:56:30.667Z | 20 | 0 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_a16da0f2aa4448e88baeaa6476a8c61f` | 2026-11-19T00:33:29.751Z | 20 | 0 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_c745981008a14108a737265d1c31d37b` | 2026-11-19T16:49:02.555Z | 0 | 0 | Sem execução funcional registrada. |
| `webkore_ct20_e23225bb57754bbfbf8a29ea17975556` | 2026-11-19T00:57:02.330Z | 19 | 1 | Resultado histórico; não conta na execução atual. |
| `webkore_ct20_e245a68542fa40b084776d9f52634248` | 2026-11-19T16:46:40.280Z | 0 | 0 | Sem execução funcional registrada. |


`test-results/security/results.json`, de 19/11/2026 15:55:02 UTC, registra 12 checks aprovados. O código atual conserva AuthSession, authVersion, remoção da sessão no logout e revogação total na troca de senha, além de restrições de origem, limites e erro controlado. Isso confirma presença estática das correções e aprovação atual dos testes sem banco aplicáveis; não confirma novamente a persistência ou revogação integrada.

`test-results/ct20/dependency-audit.json` registra zero alertas na árvore daquela execução. É **resultado histórico**, sem nova consulta ao serviço npm e sem prova de ausência de vulnerabilidades em 20/11/2026. O executor CT20 incorpora esse JSON histórico ao relatório atual, mesmo quando o preflight falha; essa seção herdada não deve ser confundida com auditoria nova.

`test-results/visual/after/measurements.json` possui registros de contextos e larguras com array errors vazio. É evidência histórica de medições de layout, sem nova inspeção visual da aplicação original. Não demonstra acessibilidade integral. A cópia preservada em evidencias permite inspecionar as medições exatas. Relatórios citados no código, como `Documentação/auditoria-seguranca.md`, `limpeza-visual.md` e os arquivos QA40, não foram encontrados nesta cópia; não se recuperou seu conteúdo por memória nem se presumiu seu resultado.

## 7. Problemas, correções presentes e cobertura

Problemas atuais: entrypoint ausente; MySQL indisponível para a execução integrada; documentação antiga com garantias não medidas; contratos legados de QA40 diferentes do produto; caixa de aceite LGPD apenas no cliente; diferenças entre API e UI para exclusão/troca de senha de atleta; retenção de athleteId histórico após exclusão da conta. Esses achados têm naturezas distintas: apenas o entrypoint produziu caso automatizado reprovado na execução atual.

Correções presentes no código: revogação de JWT por sessão persistida; invalidação por versão; senha atual para e-mail/senha; impedimento de alterar campos privilegiados; projeções sem hash; filtros por proprietário/vínculo; origens exatas e configuração restritiva de produção; limites de requisição; validação de notas/contagens; separação de ausência e zero; snapshots de futsal; tratamento de conflitos; neutralização de fórmulas CSV; retirada do PWA legado. Os testes atuais verificam partes dessas propriedades; os checks históricos integrados ampliam a evidência anterior sem substituir a reexecução.

Boa cobertura de cenários automatizados encontrados: cálculos de médias e evolução; notas zero e dados ausentes; datas civis; contratos de posição; perfis e snapshots; agregação de goleiro; seleção/navegação; integridade da sessão no cliente; renderização estática; escape CSV e configuração de segurança. “Boa cobertura de cenários” é avaliação qualitativa do inventário e dos casos exercitados, sem percentual de linhas.

Evidência insuficiente nesta auditoria: jornadas completas com banco atual; migrations aplicadas; rollback e concorrência reais no MySQL; recuperação de backup; operação prolongada; carga/latência simultânea; disponibilidade; dispositivos e navegadores variados; leitor de tela e contraste; governança/retenção de dados e uso com menores; teste de campo com treinadores/atletas; comportamento de downloads em diferentes planilhas. Não foram encontrados testes de carga que comprovem os antigos 50 usuários nem medições que assegurem 99% ou dois segundos.

## 8. Limites e recomendações de testes futuros

1. Restaurar o entrypoint em tarefa de desenvolvimento separada e reexecutar o caso de conflito de porta e a inicialização normal. Esta auditoria não alterou o código.
2. Disponibilizar servidor MySQL de teste local e reexecutar o runner isolado com --security; confirmar nome temporário, resultados e limpeza efetiva sem usar tabelas do banco principal.
3. Separar asserções por casos nos scripts de integração e revisar QA40 contra perfis versão 2 e rotas existentes. Manter explícito o cenário de edição de data como capacidade ausente, em vez de divulgar aprovação.
4. Testar falhas entre criação de User e emissão de sessão, respostas perdidas após escrita e salvamento parcial de múltiplos participantes. Definir critérios de concorrência para ratings/medidas além de expectedMetrics legado.
5. Exercitar exclusão de conta e retenção de registros/exports; teste de aceite de dados no backend e fluxo de menores somente após definição dos requisitos correspondentes.
6. Medir usabilidade em tarefas, acessibilidade e dispositivos reais; aferir desempenho com ambiente/carga/percentis explícitos e recuperação por backup restaurado. Não estimar capacidade por quantidade de casos aprovados.

## 9. Conclusão técnica

O código reúne capacidades de gestão de equipes, vínculo, treino, avaliação e acompanhamento com regras compartilhadas verificadas em numerosos cenários locais. A execução atual fornece evidência positiva para 89 unidades e uma falha concreta de inicialização, mas não permite homologar o sistema completo sobre o banco atual. Resultados históricos demonstram que testes integrados já foram registrados como aprovados em outros contextos. A conclusão defensável para o TCC é de implementação funcional identificada com validação parcial atual, limitações operacionais explícitas e necessidade de nova regressão integrada após disponibilizar ambiente e resolver o entrypoint.

## 10. Complemento independente — WebKoreSlides

**Nenhum resultado desta seção integra os totais 167/90/89/1 do WebKore.** A apresentação tem 18 scripts `.mjs` em tests/, com funções distintas: regressão corrente (`refinement.mjs`), cena (`universe.mjs`, `arena.mjs`, `museum.mjs`), travessias/poses (`opening`, `museum-travel`, `journey-travel`, `journey-cycles`, `athletes`, `solution`, `navigation`), inspeção/captura (`inspect`, `arena-inspect`, `universe-inspect`, `final-capture`, `capture-product`) e implementações anteriores (`browser`, `states`). `test:arena` e `test:universe` apontam ambos para universe.mjs: aliases não são dois testes distintos. Asserções e capturas de cenas não validam a API do produto; capture-product intercepta HTTP com fixtures.

A compilação atual dos slides foi executada em diretório separado e aprovada, com aviso de chunks acima de 500 kB. A suíte `npm test` foi executada sobre o **dist preexistente**, pois refinement importa serve.mjs, cujo root é fixo em dist. Foram aprovados 11 checks nomeados e reprovado o 12º, “Zero requisições externas e zero erros de execução”, devido a cinco eventos ERR_INTERNET_DISCONNECTED capturados durante o cenário offline. Arrays remote e overflow permanecem vazios. Portanto, a condição composta falhou por erros de recurso offline; não por chamada à API do WebKore ou por exceção de regra de negócio. O mesmo padrão já estava no JSON anterior preservado.

O documento `docs/VALIDACAO.md` declara 12 aprovações e zero erros; isso diverge do JSON disponível e da reexecução atual. Não se descartaram os erros para aprovar a suíte. Os checks de navegação, fallback, fullscreen, modo apresentador e layout referem-se ao artefato servido; não garantem identidade desse artefato com o código recém-compilado. `docs/PERFORMANCE-UNIVERSE.md` se declara registro anterior e remete ao museu; seus parâmetros de cena não devem ser tratados como configuração vigente sem conferir o componente atual.

Há ainda divergência de empacotamento identificada estaticamente: vite.config.js define base `/WebKoreSlides/`; o HTML recém-compilado referencia `/WebKoreSlides/assets/...`. O servidor serve.mjs serve dist na raiz e não remove esse prefixo. Se o build novo substituir dist sem adaptar a forma de servir, essas URLs procuram uma subpasta ausente. O dist existente que a suíte usou não equivale a esse build novo. Esse achado é inspeção de caminhos, não uma execução nova de todos os checks sobre o artefato recém-gerado. Não se realizou publicação nem alteração de configuração.

Logs e evidências: [compilação](evidencias/slides-build.txt), [execução atual](evidencias/slides-refinement-execucao.txt), [JSON atual](evidencias/slides-refinement-atual.json) e [JSON histórico preservado](evidencias/slides-refinement-historico.json). Outros scripts de cenas/inspeção foram inventariados, mas não reexecutados. JSON históricos de opening/museum e lifecycle registram seus próprios estados; não se somam às aprovações atuais nem à qualidade funcional do sistema original.
