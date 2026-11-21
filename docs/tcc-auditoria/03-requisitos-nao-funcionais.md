# Requisitos não funcionais

Catálogo técnico de 20/11/2026. As propriedades são restritas ao alcance das evidências descritas depois da tabela. Prioridade é uma classificação analítica. A expressão de um requisito não comprova conformidade de implantação ou atendimento integral em produção.

| NÚMERO DO REQUISITO | Descrição | Nome do requisito | Prioridade | Dependência |
|---|---|---|---|---|
| RNF-001 | O sistema deve armazenar senhas com bcrypt e custo 10, sem retornar passwordHash nas projeções públicas. | Proteção de senhas | Essencial | RF-001, RF-002 |
| RNF-002 | O sistema deve validar JWT HS256, issuer webkore-api, audience webkore-app, exp, jti, identidade e versão da conta antes de autorizar rotas protegidas. | Validação de autenticação | Essencial | RF-002 |
| RNF-003 | O sistema deve conferir sessão persistida e expiração em cada autenticação e invalidar sessões revogadas ou de versão anterior. | Revogação persistente | Essencial | RNF-002, RF-004, RF-006 |
| RNF-004 | O sistema deve limitar consultas e escritas pelo proprietário da equipe, status de vínculo e identidade do atleta conforme a operação. | Autorização por escopo | Essencial | RNF-002, RF-017 |
| RNF-005 | O sistema deve manter unicidade de e-mail, código de equipe, vínculo equipe/atleta e registro treino/atleta por restrições do schema. | Unicidade relacional | Essencial | RF-001, RF-009, RF-016, RF-022 |
| RNF-006 | O sistema deve persistir operações de criação/edição de treino em transação Serializable e atualizar perfis/equipes em transação conforme as rotas implementadas. | Atomicidade das operações | Essencial | RF-014, RF-022, RF-025 |
| RNF-007 | O sistema deve preservar snapshots de critérios, notas, posição e função nas avaliações de futsal já registradas ao alterar a configuração corrente. | Integridade histórica | Essencial | RF-014, RF-025 |
| RNF-008 | O sistema deve validar tipos, tamanhos, datas, notas, contagens e consistência dos dados na API, sem confiar somente no formulário. | Validação de entradas | Essencial | RF-001, RF-022, RF-025 |
| RNF-009 | O sistema deve recusar origens não configuradas e exigir origens HTTPS exatas e segredo de pelo menos 32 bytes não trivial na configuração de produção. | Configuração segura | Essencial | RNF-002 |
| RNF-010 | O sistema deve aplicar limites configuráveis de requisições, com padrões de 20 logins, 10 cadastros e 3000 chamadas de API por janela de 15 minutos. | Limitação de requisições | Importante | RF-001, RF-002 |
| RNF-011 | O sistema deve limitar JSON a 100 kB, recusar compressão no parser e responder com JSON controlado para erros tratados sem expor stack ao cliente. | Proteção do protocolo | Importante | RNF-008 |
| RNF-012 | O sistema deve marcar respostas da API com Cache-Control no-store e aplicar headers de proteção por Helmet. | Proteção de respostas | Importante | RNF-009 |
| RNF-013 | O sistema deve persistir somente o token de autenticação no armazenamento de sessão do navegador e consultar os dados da API em vez de autenticar por cache legado. | Sessão cliente | Essencial | RF-003 |
| RNF-014 | O sistema deve escapar células CSV, duplicar aspas e neutralizar os prefixos de fórmula tratados por csvCell. | Segurança do CSV | Importante | RF-032 |
| RNF-015 | O sistema deve utilizar React/Vite no cliente, API Express e persistência Prisma/MySQL, com regras compartilhadas em shared/. | Arquitetura em camadas | Essencial | Nenhuma |
| RNF-016 | O sistema deve manter layout adaptável e navegação compacta por CSS e componentes; aferir comportamento nas larguras registradas sem extrapolar para todos os dispositivos. | Responsividade | Importante | RF-008 |
| RNF-017 | O sistema deve disponibilizar rótulos de formulário, estados de carregamento/erro, confirmações e alternativas textuais/tabulares nos componentes identificados. | Recursos de acessibilidade | Importante | RF-023, RF-029 |
| RNF-018 | O sistema deve usar datas civis YYYY-MM-DD para nascimento, validando datas reais não futuras e calculando idade no fuso America/Sao_Paulo. | Consistência de datas civis | Importante | RF-001, RF-005 |
| RNF-019 | O sistema deve cancelar consultas substituídas e limitar a espera HTTP do cliente a 10000 ms, exibindo mensagem de falha de conexão. | Controle de requisições cliente | Importante | RF-003 |
| RNF-020 | O sistema deve disponibilizar testes automatizados e manter regras de domínio em funções/componentes reaproveitáveis para apoiar regressão. | Testabilidade e manutenção | Importante | RNF-015 |
| RNF-021 | O sistema deve detectar conflitos de updatedAt em atualização de equipe e de expectedMetrics quando enviado na edição de métricas legadas, respondendo 409. | Concorrência explícita | Importante | RF-010, RF-013, RF-026 |
| RNF-022 | O sistema deve registrar metadados de escritas de API em produção ou com SECURITY_LOGS=1, incluindo requestId e status, sem corpo, senha, token ou e-mail nos logs desse middleware. | Rastreio de escritas | Importante | RNF-002 |

## Propriedades observadas e alcance da verificação

RNF-001 a RNF-015 e RNF-018 a RNF-022 possuem mecanismos identificados no código. A suíte atual confirma cenários unitários, de renderização estática e de API sem banco, não a implantação completa. bcrypt custo 10 aparece no cadastro e na troca de senha; a revogação persistente, transações e cascatas não foram reexecutadas contra MySQL nesta auditoria. A análise de `schema.prisma` e migrations não prova que o banco instalado esteja sincronizado.

RNF-004 não significa ocultação de todo metadado de equipe pendente: `visibleTeams` permite recuperar a equipe relacionada ao próprio vínculo; treinos exigem aprovação. RNF-006 é por operação/participante; salvar todos os atletas na tela não é uma única transação. RNF-007 é mais forte nos snapshots de futsal; o modelo legado renomeia métricas históricas por nome em certas operações. RNF-013 é uma propriedade do serviço de sessão, não garantia de que nenhum dado do produto apareça em qualquer armazenamento do navegador: bases e filas legadas são preservadas para recuperação manual e não usadas como fonte de autenticação. Token em localStorage continua exposto a JavaScript da mesma origem em caso de XSS.

RNF-016 tem CSS e registros históricos de medidas visuais; não foi reexecutada uma matriz completa de dispositivos nesta auditoria. RNF-017 identifica recursos específicos, sem certificação WCAG, auditoria de contraste completa ou validação com leitor de tela. RNF-019 é limite de espera do cliente, não SLA da API. RNF-020 não implica suíte totalmente aprovada: há uma falha de inicialização. RNF-022 não constitui trilha imutável ou auditoria dos downloads CSV.

Evidências principais: `server/src/lib/security.js`, `sessions.js`, `acesso.js`, `validacao.js`, `avaliacoes.js`; `server/src/aplicativo.js`; `prisma/schema.prisma`; `src/services/{api,session,storage,reports}.js`; `shared/birthDate.js`; `src/componentes/`; `src/styles/`; `tests/` e `qa/ct20/`. A matriz 07 detalha as correspondências.

## Qualidades desejadas ainda não demonstradas

Não se confirmou capacidade de 50 usuários simultâneos, resposta em dois segundos, disponibilidade de 99%, salvamento offline em 500 ms, recuperação de desastre, restauração de backup, compatibilidade integral entre navegadores ou conformidade LGPD completa. Essas metas aparecem em documentação antiga ou seriam critérios futuros; não foram incorporadas como propriedades já verificadas. Antes de tratá-las como requisitos aprovados, é necessário definir ambiente, carga, volume de dados, percentis, período de medição e critérios de aceite. PWA/offline exigem implementação que o produto atual não contém; adicionar modalidade também exige atualizar catálogo e possivelmente componentes/regras.
