# Casos de uso do WebKore

Análise de 20/11/2026. Fonte principal: código local do WebKore; a apresentação é fonte complementar. Os fluxos descrevem implementação observada, não homologação integral em execução. Rotas abaixo incluem o prefixo `/api`. Evidências de teste indicam arquivos existentes; a execução e seus limites constam no relatório 06. Todos os caminhos de produto são relativos a `C:/Users/felip/Downloads/WebKore - Copia/`.

Os únicos perfis de usuário identificados são treinador e atleta. MySQL/Prisma e o navegador são recursos técnicos de apoio, não atores humanos adicionais. O sistema não possui administrador global, responsável legal ou avaliador independente implementado.

Nos fluxos autenticados, uma requisição sem token ou com sessão inválida termina em 401 antes da operação; os textos específicos estão no UC-003. Falhas inesperadas de persistência usam `sendError`: 500 com a mensagem contextual da rota, sem stack no JSON. Isso não constitui garantia de que toda falha de rede corresponda a rollback: uma resposta pode se perder depois de uma escrita concluída. Cada caso abaixo explicita seus caminhos relevantes e restrições adicionais.

## Autenticação e contas

### UC-001 — Cadastrar conta

**Código:** UC-001  
**Nome:** Cadastrar conta  
**Objetivo:** Criar uma conta e iniciar uma sessão autenticada.  
**Ator principal:** Visitante que escolhe treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** API e persistência disponíveis; e-mail ainda não cadastrado.  
**Gatilho:** Envio do formulário de cadastro.  
**Pós-condições:** User e AuthSession criados; token recebido e área do perfil aberta.

#### Fluxo principal

1. O visitante abre o cadastro e escolhe treinador ou atleta.
2. Informa nome, e-mail e senha; no perfil atleta, informa a data de nascimento. Marca o aceite de tratamento de dados solicitado pelo formulário.
3. O cliente normaliza o e-mail e valida o nascimento do atleta; POST /api/auth/register valida os campos e consulta o e-mail.
4. O servidor calcula bcrypt com custo 10, cria a conta e monta os dados autorizados.
5. O servidor cria a sessão e retorna 201 com token, usuário e estado; o cliente valida a resposta, guarda o token e abre Equipes.

#### Fluxos alternativos

**FA-01 — Cadastro de treinador.** Início: passo 1. O visitante escolhe treinador; o servidor grava birthDate nulo; prossegue no passo 3.

**FA-02 — Resposta cancelada no cliente.** Início: passo 5. Se a requisição foi cancelada, authenticate não persiste o token; encerra sem autenticação local, ainda que o servidor possa ter concluído o cadastro.

#### Fluxos de exceção

**FE-01 — Campos ausentes ou inválidos.** Início: passo 3. Sem nome, e-mail, senha ou perfil: 400, “Informe nome, e-mail, senha e perfil.” Perfil inválido: 400, “Perfil inválido.” Data futura/inválida e senha fora do contrato também retornam 400; a criação não é iniciada.

**FE-02 — E-mail existente.** Início: passo 3. Retorna 409, “Ja existe uma conta com este e-mail.”; nenhuma segunda conta é criada.

**FE-03 — Resposta incompleta.** Início: passo 5. rememberSession lança ApiError 502, “O servidor retornou uma sessão incompleta. Tente novamente.”; o cliente não autentica. Cadastro e emissão da sessão não formam uma transação única: falha posterior à criação pode deixar a conta persistida.

**FE-04 — Aceite não marcado na interface.** Início: passo 3. Antes de chamar onRegister, submitRegistro mostra “Aceite o consentimento LGPD para criar a conta.” e encerra o envio. A API não valida consent e o schema não registra aceite, versão de termo ou responsável.

#### Regras de negócio relacionadas

E-mail em minúsculas e único; perfil COACH/ATHLETE; nova senha com pelo menos 6 caracteres e até 72 bytes; nascimento civil não futuro, obrigatório para atleta no cadastro. O aceite é exigido somente no cliente; não é prova de consentimento registrado nem de conformidade legal.

#### Requisitos associados

RF-001. Dependências funcionais: Nenhuma.

#### Evidências técnicas

src/paginas/PaginaLogin.jsx; src/services/session.js: authenticate; server/src/rotas/autenticacao.rotas.js: POST /register; shared/birthDate.js; prisma/schema.prisma: User/AuthSession.

Testes relacionados: api.test.js; session.test.js; birth-date.test.js; CT-01/CT-02 (integração não reexecutada).

### UC-002 — Entrar na conta

**Código:** UC-002  
**Nome:** Entrar na conta  
**Objetivo:** Autenticar a conta no perfil selecionado.  
**Ator principal:** Treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Conta cadastrada e API disponível.  
**Gatilho:** Envio de Entrar.  
**Pós-condições:** Token persistido localmente e sessão aplicada ao perfil retornado.

#### Fluxo principal

1. O usuário informa e-mail, senha e perfil na página de login.
2. O cliente envia POST /api/auth/login com e-mail normalizado.
3. O servidor valida os dados, busca a conta e compara a senha com bcrypt e o perfil opcional.
4. O servidor monta o estado autorizado, emite AuthSession/JWT e responde com os dados.
5. O cliente verifica integridade e perfil da resposta e abre o lobby correspondente.

#### Fluxos alternativos

**FA-01 — Perfil omitido por cliente de API.** Início: passo 3. A API aceita role ausente e autentica pela conta; a interface exige a escolha do perfil. Retorna ao passo 4.

#### Fluxos de exceção

**FE-01 — Credenciais divergentes.** Início: passo 3. Conta inexistente, senha incorreta ou perfil diferente retornam 401, “Credenciais invalidas.”; nenhuma sessão é emitida.

**FE-02 — API inacessível.** Início: passo 2. request lança NetworkError: “Não foi possível conectar à API. Verifique sua conexão e o servidor.”; a tela mostra a mensagem e não autentica localmente.

**FE-03 — Excesso de tentativas.** Início: passo 2. Limiter de login responde 429 com “Muitas tentativas. Aguarde antes de tentar novamente.”; encerra a tentativa.

#### Regras de negócio relacionadas

JWT HS256 com issuer, audience, exp, jti e versão da conta; validade padrão 86400 segundos, configurável entre 300 e 604800.

#### Requisitos associados

RF-002. Dependências funcionais: RF-001.

#### Evidências técnicas

src/paginas/PaginaLogin.jsx; src/App.jsx: handleLogin; src/services/session.js: authenticate; server/src/rotas/autenticacao.rotas.js: POST /login; server/src/lib/sessions.js: issueSession.

Testes relacionados: session.test.js; api.test.js; security-config.test.js; CT-03.

### UC-003 — Restaurar e atualizar sessão

**Código:** UC-003  
**Nome:** Restaurar e atualizar sessão  
**Objetivo:** Recuperar os dados autorizados ao reabrir a aplicação e atualizar o painel.  
**Ator principal:** Treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Token local existente para a restauração autenticada.  
**Gatilho:** Carregamento da aplicação, foco da janela, troca de token entre abas, atualização manual ou intervalo visível de 60 segundos.  
**Pós-condições:** Estado do cliente corresponde à resposta autorizada mais recente aceita.

#### Fluxo principal

1. O hook consulta o token e inicia restoreSession.
2. O cliente envia GET /api/auth/me com Bearer e cache no-store.
3. O middleware verifica assinatura, claims, sessão persistida, validade e authVersion.
4. buildSessionPayload seleciona equipes, vínculos, usuários e registros conforme a conta.
5. O hook aplica a resposta somente se a versão da operação e o token ainda correspondem à sessão corrente.

#### Fluxos alternativos

**FA-01 — Sem token.** Início: passo 1. restoreSession retorna null; a aplicação abre login, encerrando a restauração.

**FA-02 — Resposta antiga.** Início: passo 5. Se outra autenticação substituiu o token, a resposta anterior é ignorada; mantém a sessão mais recente.

**FA-03 — Outra aba altera a conta.** Início: passo 1. O evento storage oculta imediatamente os dados antigos e força uma restauração do novo token; volta ao passo 2.

#### Fluxos de exceção

**FE-01 — Token ou sessão inválida.** Início: passo 3. Sem token: 401 “Token não informado.”; assinatura/claims inválidos: “Token inválido.”; sessão ausente, expirada ou incompatível: “Sessão inválida. Entre novamente.”. O cliente limpa somente o token ainda correspondente.

**FE-02 — Falha de rede.** Início: passo 2. A sessão não é reconstruída por cache; a interface oferece “Tentar novamente”. Na atualização de uma sessão já aberta, o hook mantém aviso de falha. Não há garantia de dados atualizados durante a indisponibilidade.

#### Regras de negócio relacionadas

Atleta recebe somente o próprio vínculo e os próprios registros; treinos exigem aprovação. Consultas de equipe podem revelar metadados de vínculo pendente/rejeitado; isso não concede leitura dos treinos.

#### Requisitos associados

RF-003. Dependências funcionais: RF-002.

#### Evidências técnicas

src/hooks/useWebKoreData.js: refresh e efeitos; src/services/session.js: restoreSession/rememberSession; server/src/rotas/autenticacao.rotas.js: buildSessionPayload; server/src/lib/acesso.js; server/src/intermediario/autenticacao.js.

Testes relacionados: session.test.js; api.test.js; navigation.test.js; CT-04.

### UC-004 — Encerrar sessão

**Código:** UC-004  
**Nome:** Encerrar sessão  
**Objetivo:** Revogar a sessão atual e sair da aplicação.  
**Ator principal:** Treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão autenticada.  
**Gatilho:** Acionamento de Sair.  
**Pós-condições:** AuthSession atual removida e token local apagado após confirmação ou 401.

#### Fluxo principal

1. O usuário aciona Sair.
2. O cliente envia POST /api/auth/logout com o token atual.
3. O servidor remove a sessão de mesmo id e userId e retorna 204.
4. O hook limpa token, estado e sessão; a aplicação abre login.

#### Fluxos alternativos

**FA-01 — Sessão já inválida.** Início: passo 2. Se a API responde 401, logout aceita a invalidação e segue para o passo 4.

**FA-02 — Outras sessões.** Início: passo 3. Sessões distintas da mesma conta permanecem válidas; encerra somente a sessão atual.

#### Fluxos de exceção

**FE-01 — Revogação não confirmada.** Início: passo 2. Falha de rede ou erro diferente de 401 mantém a sessão local e mostra “Não foi possível encerrar a sessão no servidor. Tente sair novamente.”; retorna à interface para nova tentativa.

#### Regras de negócio relacionadas

A revogação é persistida em AuthSession; apagar apenas o token no navegador não é o comportamento completo de logout.

#### Requisitos associados

RF-004. Dependências funcionais: RF-002.

#### Evidências técnicas

src/hooks/useWebKoreData.js: actions.logout; src/App.jsx: logout; server/src/rotas/autenticacao.rotas.js: POST /logout; prisma/schema.prisma: AuthSession.

Testes relacionados: security-check.mjs: logout (histórico); security-ui.cases.mjs: falha no logout (não executado); CT-04.

### UC-005 — Consultar e editar Meu Perfil

**Código:** UC-005  
**Nome:** Consultar e editar Meu Perfil  
**Objetivo:** Consultar e atualizar os dados da própria conta.  
**Ator principal:** Treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão autenticada; não exige equipe.  
**Gatilho:** Acesso a Meu Perfil e envio de Salvar perfil.  
**Pós-condições:** Campos autorizados atualizados e estado consultado novamente.

#### Fluxo principal

1. O usuário acessa a rota pessoal independente de equipe.
2. A página mostra identificação da conta e preenche nome/e-mail; para atleta, mostra foto/iniciais, nascimento e idade.
3. O usuário edita os campos e informa a senha atual se alterar o e-mail.
4. A página valida os dados e envia PATCH /api/auth/me; o servidor valida novamente e atualiza User em transação.
5. O cliente atualiza o painel e informa “Perfil atualizado.”.

#### Fluxos alternativos

**FA-01 — E-mail mantido.** Início: passo 3. Nome, e para atleta foto/nascimento, podem ser alterados sem senha atual; volta ao passo 4.

**FA-02 — Conta antiga sem nascimento.** Início: passo 2. A página apresenta “Não informada” e permite preencher data válida; não inventa idade.

#### Fluxos de exceção

**FE-01 — Tentativa de alterar identidade.** Início: passo 4. role, id, userId ou passwordHash no corpo geram 403, “Você não tem permissão para alterar a identidade ou o perfil de acesso da conta.”; nada é alterado.

**FE-02 — Senha atual ausente ou incorreta.** Início: passo 4. Ao mudar e-mail, retorna 403, “Informe a senha atual para alterar o e-mail ou a senha.”; transação não é iniciada.

**FE-03 — E-mail duplicado ou dados inválidos.** Início: passo 4. Conflito único é 409 pelo sendError; nome/e-mail/data inválidos são 400 ou bloqueados pelo formulário. A tela mantém o formulário e apresenta a mensagem.

#### Regras de negócio relacionadas

O treinador não altera dados pessoais de um atleta pelo vínculo esportivo. Foto no formulário do atleta é limitada a três caracteres; a API aceita texto até 191. A página do atleta não expõe troca de senha nem exclusão.

#### Requisitos associados

RF-005. Dependências funcionais: RF-002.

#### Evidências técnicas

src/paginas/MeuPerfil.jsx: MyProfilePage/save; src/App.jsx: profile; server/src/rotas/autenticacao.rotas.js: PATCH /me; shared/birthDate.js.

Testes relacionados: athlete-components.test.js; navigation.test.js; birth-date.test.js; CT-05.

### UC-006 — Alterar senha

**Código:** UC-006  
**Nome:** Alterar senha  
**Objetivo:** Substituir a senha e invalidar as sessões anteriores.  
**Ator principal:** Treinador pela interface; treinador ou atleta pela API.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão válida e conhecimento da senha atual.  
**Gatilho:** Preenchimento de Nova senha em Meu Perfil ou PATCH autenticado pela API.  
**Pós-condições:** Hash substituído, authVersion incrementado e todas as sessões removidas; novo login exigido.

#### Fluxo principal

1. O treinador acessa Meu Perfil e informa nova senha e senha atual.
2. O cliente valida tamanho e envia PATCH /api/auth/me.
3. O servidor compara a senha atual com o hash vigente.
4. Em transação, atualiza o hash, incrementa authVersion e remove todas as AuthSession da conta.
5. A API retorna reauthenticate=true; o hook limpa os dados e informa “Senha alterada. Entre novamente para continuar.”.

#### Fluxos alternativos

**FA-01 — Atleta utiliza a API.** Início: passo 1. O endpoint não restringe a troca ao treinador; um cliente autenticado de atleta pode enviar password/currentPassword e seguir no passo 3. Essa opção não aparece no formulário do atleta.

#### Fluxos de exceção

**FE-01 — Senha nova fora do contrato.** Início: passo 2. Formulário impede ou API retorna 400 para menos de seis caracteres ou mais de 72 bytes; nenhuma atualização é aplicada.

**FE-02 — Senha atual incorreta.** Início: passo 3. 403, “Informe a senha atual para alterar o e-mail ou a senha.”; senha e sessões permanecem.

**FE-03 — Atualização concorrente.** Início: passo 4. O update condiciona authVersion e passwordHash anteriores; se não encontra a versão esperada, Prisma P2025 é convertido em 404 “Registro não encontrado.”. Não há mensagem exclusiva para corrida de troca de senha.

#### Regras de negócio relacionadas

A troca de senha revoga todas as sessões; a interface do atleta não disponibiliza a operação.

#### Requisitos associados

RF-006. Dependências funcionais: RF-002.

#### Evidências técnicas

src/paginas/MeuPerfil.jsx: save; server/src/rotas/autenticacao.rotas.js: PATCH /me; src/hooks/useWebKoreData.js: mutate; server/src/intermediario/autenticacao.js.

Testes relacionados: security-check.mjs (histórico); security-ui.cases.mjs (não executado); security-config.test.js.

### UC-007 — Excluir própria conta

**Código:** UC-007  
**Nome:** Excluir própria conta  
**Objetivo:** Remover a conta autenticada.  
**Ator principal:** Treinador pela interface; ambos os perfis pela API.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão válida; confirmação no formulário do treinador.  
**Gatilho:** Acionamento de Excluir conta.  
**Pós-condições:** Usuário e sessões excluídos; equipes do treinador removidas; cliente retorna ao login.

#### Fluxo principal

1. O treinador abre Meu Perfil e aciona Excluir conta.
2. A interface solicita confirmação e informa que as equipes criadas serão removidas.
3. Após confirmar, envia DELETE /api/auth/me.
4. A transação remove as equipes do treinador, quando houver, e o usuário; cascatas removem seus dependentes relacionais.
5. A API retorna 204; o cliente apaga a sessão e abre login.

#### Fluxos alternativos

**FA-01 — Cancelamento.** Início: passo 2. A confirmação retorna falso; nenhuma requisição é enviada e a conta permanece.

**FA-02 — Exclusão por atleta via API.** Início: passo 3. O endpoint aceita o atleta autenticado; exclui User, Membership e AuthSession associados, sem apagar os TrainingRecord por athleteId escalar. Encerra com 204.

#### Fluxos de exceção

**FE-01 — Sessão inválida.** Início: passo 3. O middleware responde 401; exclusão não é iniciada.

**FE-02 — Falha transacional.** Início: passo 4. sendError devolve código controlado; erro inesperado usa 500 e “Erro ao excluir conta.”; transação é revertida e a interface mostra a mensagem.

#### Regras de negócio relacionadas

Não há exclusão automática integral do histórico do atleta em equipes alheias: TrainingRecord.athleteId não possui FK para User. A UI oferece o botão somente ao treinador; não solicita senha atual para excluir.

#### Requisitos associados

RF-007. Dependências funcionais: RF-002.

#### Evidências técnicas

src/paginas/MeuPerfil.jsx: deleteAccount; server/src/rotas/autenticacao.rotas.js: DELETE /me; prisma/schema.prisma: cascatas e athleteId escalar.

Testes relacionados: security-check.mjs: exclusão de conta (histórico); integration-check.js (não executado).

## Equipes e critérios

### UC-008 — Listar e selecionar equipes

**Código:** UC-008  
**Nome:** Listar e selecionar equipes  
**Objetivo:** Escolher o contexto de equipe para consultar ou gerenciar dados.  
**Ator principal:** Treinador ou atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão restaurada.  
**Gatilho:** Acesso ao lobby Equipes ou acionamento de Acessar dados.  
**Pós-condições:** Equipe autorizada selecionada na URL e painel correspondente aberto.

#### Fluxo principal

1. O usuário acessa Equipes.
2. O treinador vê equipes próprias; o atleta vê equipes aprovadas pelo seletor do lobby.
3. O usuário escolhe uma equipe.
4. A aplicação gera a rota com o identificador e verifica routeError antes de renderizar a área.

#### Fluxos alternativos

**FA-01 — Nenhuma equipe disponível.** Início: passo 2. O lobby apresenta estado vazio; treinador pode criar equipe, atleta pode buscar por código; encerra sem seleção.

**FA-02 — Troca de equipe.** Início: passo 3. O usuário retorna ao lobby e escolhe outra equipe; a rota define novo contexto e reinicializa páginas vinculadas à equipe.

#### Fluxos de exceção

**FE-01 — URL sem permissão ou registro removido.** Início: passo 4. routeError apresenta “Página indisponível” e o motivo com opção Minhas equipes; não seleciona silenciosamente outra equipe.

**FE-02 — Restauração falha.** Início: passo 1. A interface exibe o aviso de sessão e opção de tentar novamente; não carrega equipe de cache local como fonte substituta.

#### Regras de negócio relacionadas

Uma conta pode ter múltiplas equipes/vínculos; atleta pendente não abre a área de dados da equipe.

#### Requisitos associados

RF-008. Dependências funcionais: RF-002.

#### Evidências técnicas

src/App.jsx: openTeam e routeError; src/services/navigation.js; src/utils/selectors.js; src/paginas/treinador/LobbyTreinador.jsx; src/paginas/atleta/Lobby.jsx.

Testes relacionados: navigation.test.js; athlete-components.test.js; CT-20.

### UC-009 — Criar equipe

**Código:** UC-009  
**Nome:** Criar equipe  
**Objetivo:** Cadastrar equipe e gerar seu código de entrada.  
**Ator principal:** Treinador.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão de treinador.  
**Gatilho:** Envio do formulário de criação no lobby.  
**Pós-condições:** Team vinculada ao treinador; código único e critérios iniciais disponíveis.

#### Fluxo principal

1. O treinador abre o formulário de nova equipe.
2. Informa nome e escolhe Futebol, Vôlei, Basquete, Futsal ou Handebol.
3. O cliente envia POST /api/teams; a API valida perfil, nome e modalidade.
4. O servidor gera id e WK-TEAM- seguido de 16 caracteres hexadecimais, cria critérios iniciais e, para futsal, os dois perfis.
5. A API retorna 201; o hook atualiza a lista de equipes.

#### Fluxos alternativos

**FA-01 — Modalidade diferente de futsal.** Início: passo 4. A equipe recebe critérios objetivos da modalidade e qualitativos legados; não cria EvaluationProfile de futsal; segue ao passo 5.

#### Fluxos de exceção

**FE-01 — Perfil atleta.** Início: passo 3. 403, “Apenas treinadores podem criar equipes.”; nenhuma equipe criada.

**FE-02 — Dados insuficientes.** Início: passo 3. 400, “Informe nome e modalidade da equipe.”; nome textual inválido também é recusado.

**FE-03 — Conflito de persistência.** Início: passo 4. P2002 torna-se 409; não foi identificado retry específico para colisão do código.

#### Regras de negócio relacionadas

Modalidades aceitas são as do catálogo; o código é gerado no servidor e único no schema.

#### Requisitos associados

RF-009. Dependências funcionais: RF-002.

#### Evidências técnicas

src/paginas/treinador/LobbyTreinador.jsx; server/src/rotas/times.rotas.js: POST /; shared/criteria.js: normalizeModality/metricCatalog; prisma/schema.prisma: Team.

Testes relacionados: contracts.test.js; CT-06 (não executado).

### UC-010 — Editar dados da equipe

**Código:** UC-010  
**Nome:** Editar dados da equipe  
**Objetivo:** Atualizar nome e modalidade da equipe.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria existente e sessão válida.  
**Gatilho:** Salvamento em Configurações da equipe.  
**Pós-condições:** Team atualizada e nova consulta do painel realizada.

#### Fluxo principal

1. O treinador abre Configurações da equipe.
2. Edita nome e modalidade.
3. O cliente envia PATCH /api/teams/:teamId.
4. A API busca a equipe por id e coachId, valida campos e executa update condicional por updatedAt em transação.
5. A interface exibe “Equipe atualizada.” após a operação.

#### Fluxos alternativos

**FA-01 — Alteração parcial por API.** Início: passo 2. É possível enviar apenas name ou modality; campos omitidos são preservados; segue ao passo 4.

#### Fluxos de exceção

**FE-01 — Equipe fora do escopo.** Início: passo 4. 404, “Equipe nao encontrada.”; atleta recebe 403 “Apenas treinadores podem editar equipes.”.

**FE-02 — Nome vazio ou modalidade inválida.** Início: passo 4. 400, “Informe o nome da equipe.” ou “Informe a modalidade da equipe.”; sem persistência.

**FE-03 — Conflito de versão.** Início: passo 4. 409, “A equipe foi alterada em outra operação. Atualize o painel e tente novamente.”; rollback e necessidade de atualização.

#### Regras de negócio relacionadas

A alteração da modalidade não reescreve snapshots de avaliações antigas; não há migração automática completa do histórico esportivo para a nova modalidade.

#### Requisitos associados

RF-010. Dependências funcionais: RF-009.

#### Evidências técnicas

src/paginas/treinador/ConfigsTreinador.jsx: salvarTime; server/src/rotas/times.rotas.js: PATCH /:teamId.

Testes relacionados: integration-check.js: configuração e concorrência (não executado).

### UC-011 — Consultar e copiar código da equipe

**Código:** UC-011  
**Nome:** Consultar e copiar código da equipe  
**Objetivo:** Compartilhar o identificador utilizado nas solicitações de vínculo.  
**Ator principal:** Treinador.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria carregada.  
**Gatilho:** Acionamento de copiar código no lobby ou configurações.  
**Pós-condições:** Código disponibilizado na área de transferência quando a operação é aceita.

#### Fluxo principal

1. O treinador consulta o código exibido no card ou nas configurações.
2. Aciona o botão de copiar.
3. A página verifica navigator.clipboard e executa writeText(team.code).
4. A página apresenta “Código copiado.”.

#### Fluxos alternativos

**FA-01 — Consulta visual.** Início: passo 1. O treinador pode ler e compartilhar o código exibido sem usar a área de transferência; encerra sem chamada de escrita.

#### Fluxos de exceção

**FE-01 — Clipboard indisponível.** Início: passo 3. A página orienta “Copie o código exibido no card.” ou “Copie o código exibido na página.”; o código continua visível.

**FE-02 — Permissão negada pelo navegador.** Início: passo 3. O catch mostra error.message ou “Não foi possível copiar o código.”; não confirma a cópia.

#### Regras de negócio relacionadas

Copiar não cria novo código nem aprova um vínculo. Não há rota de rotação de código identificada.

#### Requisitos associados

RF-011. Dependências funcionais: RF-009.

#### Evidências técnicas

src/paginas/treinador/LobbyTreinador.jsx: copiarCodigo; src/paginas/treinador/ConfigsTreinador.jsx: copiarCodigo.

Testes relacionados: CT-06 cobre criação/código; não foi encontrado teste independente da permissão de clipboard.

### UC-012 — Excluir equipe

**Código:** UC-012  
**Nome:** Excluir equipe  
**Objetivo:** Remover uma equipe com seus vínculos e dados de treino.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria existente e sessão válida.  
**Gatilho:** Acionamento de Excluir equipe.  
**Pós-condições:** Equipe e dependentes removidos; contas dos atletas preservadas; retorno ao lobby.

#### Fluxo principal

1. O treinador abre as configurações da equipe e solicita exclusão.
2. A interface alerta sobre remoção de vínculos, solicitações e treinos e pede confirmação.
3. Após confirmar, envia DELETE /api/teams/:teamId.
4. O servidor exclui por id e coachId; as relações com cascade removem dados dependentes.
5. A API retorna 204 e a interface navega para Equipes com “Equipe excluída.”.

#### Fluxos alternativos

**FA-01 — Cancelamento.** Início: passo 2. A confirmação negativa encerra sem enviar DELETE.

#### Fluxos de exceção

**FE-01 — Equipe ausente ou alheia.** Início: passo 4. deleteMany retorna count=0; API responde 404 “Equipe nao encontrada.”; não remove outra equipe.

**FE-02 — Perfil atleta.** Início: passo 3. 403, “Apenas treinadores podem excluir equipes.”; sem exclusão.

**FE-03 — Falha de banco.** Início: passo 4. Erro inesperado gera 500 “Erro ao excluir equipe.”; a página mantém contexto e mostra a mensagem.

#### Regras de negócio relacionadas

Cascatas não excluem User dos atletas; exclusão da equipe é definitiva no modelo atual, sem lixeira implementada.

#### Requisitos associados

RF-012. Dependências funcionais: RF-009.

#### Evidências técnicas

src/paginas/treinador/ConfigsTreinador.jsx: excluirTime; server/src/rotas/times.rotas.js: DELETE /:teamId; prisma/schema.prisma.

Testes relacionados: integration-check.js: cascatas (não executado).

### UC-013 — Configurar critérios das outras modalidades

**Código:** UC-013  
**Nome:** Configurar critérios das outras modalidades  
**Objetivo:** Adicionar, renomear ou remover critérios objetivos e qualitativos do modelo legado.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria de modalidade diferente de futsal.  
**Gatilho:** Ação de edição de critérios na área de avaliações.  
**Pós-condições:** Listas da equipe atualizadas, respeitando restrições do histórico.

#### Fluxo principal

1. O treinador abre Avaliação de Treinos e consulta os critérios.
2. Escolhe tipo e operação e informa o nome do critério.
3. changeCriterion valida a alteração local e envia PATCH com expectedUpdatedAt.
4. A API valida listas e concorrência, aplica a alteração e, quando cabível, renomeia SportMetric do histórico na mesma transação.
5. O cliente atualiza o painel e informa critério adicionado, renomeado ou removido.

#### Fluxos alternativos

**FA-01 — Renomear.** Início: passo 2. Substitui o nome na posição correspondente; para listas objetivas de mesmo tamanho, a API renomeia métricas persistidas; segue ao passo 5.

**FA-02 — Remover objetivo.** Início: passo 2. Remove da configuração; não há exclusão automática de todas as métricas históricas por essa ação. Segue ao passo 3.

#### Fluxos de exceção

**FE-01 — Nome vazio, duplicado ou quinto qualitativo.** Início: passo 3. changeCriterion/criteriaError impede o envio ou API retorna 400; mensagens incluem “Os nomes dos critérios não podem se repetir.” e “São permitidos no máximo quatro critérios qualitativos.”.

**FE-02 — Remoção qualitativa com histórico.** Início: passo 4. 409, “Um critério qualitativo usado em treinos não pode ser removido. Renomeie-o para preservar as notas.”; rollback.

**FE-03 — Conflito histórico ou concorrente.** Início: passo 4. P2002 retorna 409 “O nome do critério já existe no histórico. Nenhuma alteração foi aplicada.”; conflito de updatedAt retorna 409 e exige atualização.

#### Regras de negócio relacionadas

O modelo legado usa no máximo quatro campos qualitativos posicionais; não oferece snapshots equivalentes aos perfis novos em todas as operações de renomeação.

#### Requisitos associados

RF-013. Dependências funcionais: RF-009.

#### Evidências técnicas

shared/criteria.js: changeCriterion/criteriaError; src/hooks/useWebKoreData.js: editCriterion; src/paginas/treinador/ConfigsTreinador.jsx; server/src/rotas/times.rotas.js: PATCH /:teamId.

Testes relacionados: ratings.test.js; athlete-performance.test.js; integration-check.js (não executado).

### UC-014 — Configurar perfis de avaliação do futsal

**Código:** UC-014  
**Nome:** Configurar perfis de avaliação do futsal  
**Objetivo:** Definir critérios independentes para jogadores de linha e goleiros.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria de Futsal.  
**Gatilho:** Edição e salvamento dos perfis em Avaliação de Treinos.  
**Pós-condições:** Perfis versão 2 atualizados; critérios removidos arquivados; snapshots anteriores preservados.

#### Fluxo principal

1. O treinador abre a configuração de avaliações do futsal.
2. Seleciona Jogadores de Linha ou Goleiros e edita critérios qualitativos ou quantitativos.
3. O cliente valida os dois perfis e envia evaluationProfiles e expectedUpdatedAt em PATCH /api/teams/:teamId.
4. A API verifica modalidade, funções, tipos, nomes e identidades; em transação, atualiza os perfis e arquiva os critérios removidos.
5. A interface recebe a equipe atualizada e apresenta o resultado do salvamento.

#### Fluxos alternativos

**FA-01 — Outro perfil/tipo.** Início: passo 2. A seleção alterna o conjunto exibido e mantém os dois perfis no payload; retorna ao passo 2.

**FA-02 — Perfil legado.** Início: passo 4. Ao converter schemaVersion=1, a API conserva legacyCriteria; avaliações já salvas mantêm seus próprios critérios e regra de cálculo.

#### Fluxos de exceção

**FE-01 — Quantidade ou identidade inválida.** Início: passo 3. 400 para mais de quatro critérios por tipo/perfil, nome repetido no mesmo tipo, id inválido/repetido ou falta dos dois perfis. Mensagem do limite: “O limite é de 4 critérios por tipo e perfil.”.

**FE-02 — Transferência indevida.** Início: passo 4. 400, “Um critério não pode ser transferido de perfil, equipe ou tipo.”; transação revertida.

**FE-03 — Versão desatualizada.** Início: passo 4. 409, “A equipe foi alterada em outra operação. Atualize o painel e tente novamente.”; nenhum perfil é salvo parcialmente.

#### Regras de negócio relacionadas

Dois perfis: OUTFIELD e GOALKEEPER; até quatro qualitativos e quatro quantitativos por perfil; pesos qualitativos normalizados igualmente, sem editor de pesos arbitrários; quantitativos não compõem a nota.

#### Requisitos associados

RF-014. Dependências funcionais: RF-009.

#### Evidências técnicas

src/componentes/ui/AvaliacaoPosicao.jsx: PositionProfileSettings; shared/evaluations.js: validateTypedCriteria/criteriaFor; server/src/rotas/times.rotas.js: PATCH /:teamId; prisma/schema.prisma: ProfileCriterion.

Testes relacionados: position-evaluations.test.js; athlete-components.test.js; CT-16; position-integration-check.js (integrações não executadas).

## Vínculos e elenco

### UC-015 — Buscar equipe por código

**Código:** UC-015  
**Nome:** Buscar equipe por código  
**Objetivo:** Localizar uma equipe antes de solicitar vínculo.  
**Ator principal:** Atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão de atleta.  
**Gatilho:** Digitação do código recebido.  
**Pós-condições:** Dados mínimos da equipe e treinador apresentados ou ausência de resultado indicada.

#### Fluxo principal

1. O atleta abre Buscar equipe por código.
2. Digita o código; a interface aguarda 300 ms e cancela buscas anteriores.
3. O cliente envia GET /api/teams?code=...; o servidor normaliza espaços e caixa e busca o código exato.
4. A API retorna lista com zero ou um elemento; a página mostra nome, modalidade, código e identificação do treinador.

#### Fluxos alternativos

**FA-01 — Campo limpo.** Início: passo 2. A interface apaga o resultado e mostra orientação de digitação; não faz busca.

**FA-02 — Código inexistente.** Início: passo 4. A API responde 200 com []; a página mostra “Equipe não encontrada” e orienta conferir o código; encerra sem solicitação.

**FA-03 — Vínculo já existente.** Início: passo 4. Botão aparece desabilitado para approved ou pending, com texto correspondente; não envia novo pedido.

#### Fluxos de exceção

**FE-01 — Código inválido.** Início: passo 3. Texto vazio/não textual/excessivo pela API recebe 400; a interface apresenta a mensagem.

**FE-02 — Busca falha.** Início: passo 3. Erro HTTP ou de rede é mostrado no feedback; não apresenta a falha como equipe encontrada nem envia vínculo.

#### Regras de negócio relacionadas

A busca é por código exato normalizado, não uma listagem pública por nome; resposta não fornece histórico, e-mail ou elenco de terceiros.

#### Requisitos associados

RF-015. Dependências funcionais: RF-002.

#### Evidências técnicas

src/paginas/atleta/PesquisaTime.jsx: TeamSearch; server/src/rotas/times.rotas.js: GET /; shared/contracts.js: normalizeTeamCode.

Testes relacionados: contracts.test.js; CT-07 (não executado).

### UC-016 — Solicitar vínculo com equipe

**Código:** UC-016  
**Nome:** Solicitar vínculo com equipe  
**Objetivo:** Enviar pedido para aprovação do treinador.  
**Ator principal:** Atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão de atleta e código de equipe existente.  
**Gatilho:** Acionamento de Solicitar entrada.  
**Pós-condições:** Membership PENDING criada ou vínculo existente retornado; painel atualizado.

#### Fluxo principal

1. O atleta localiza a equipe pelo código.
2. Aciona Solicitar entrada.
3. O cliente envia POST /api/teams/join; a API valida perfil e código e localiza a equipe.
4. O servidor reabre vínculo REJECTED como PENDING ou faz upsert pelo par equipe/atleta.
5. A API retorna 201 e a página informa “Solicitação enviada ao treinador.”.

#### Fluxos alternativos

**FA-01 — Solicitação anteriormente rejeitada.** Início: passo 4. updateMany muda REJECTED para PENDING; o vínculo é reaproveitado e volta para a fila do treinador.

**FA-02 — Pedido pendente ou aprovado repetido pela API.** Início: passo 4. upsert com update vazio mantém o estado existente, sem duplicar o par; retorna 201. A UI normalmente impede esse acionamento.

#### Fluxos de exceção

**FE-01 — Perfil incorreto.** Início: passo 3. Treinador recebe 403, “Apenas atletas podem solicitar entrada.”; nenhuma Membership criada. Código ausente retorna 400, “Informe o codigo da equipe.”.

**FE-02 — Equipe não encontrada.** Início: passo 3. 404, “Equipe nao encontrada.”; encerra sem vínculo.

**FE-03 — Falha de persistência.** Início: passo 4. sendError trata conflitos como 409 e falha inesperada como 500 “Erro ao solicitar entrada na equipe.”; a interface não confirma sucesso.

#### Regras de negócio relacionadas

Código não concede aprovação automática; unicidade de teamId/athleteId no schema. Reabertura e upsert são operações sequenciais, sem transação abrangendo ambas.

#### Requisitos associados

RF-016. Dependências funcionais: RF-015.

#### Evidências técnicas

server/src/rotas/times.rotas.js: POST /join; src/paginas/atleta/PesquisaTime.jsx: solicitarEntrada; prisma/schema.prisma: Membership.

Testes relacionados: CT-07; integration-check.js (não executados).

### UC-017 — Responder solicitações de vínculo

**Código:** UC-017  
**Nome:** Responder solicitações de vínculo  
**Objetivo:** Aprovar ou recusar a entrada de atleta na equipe.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria com solicitação existente.  
**Gatilho:** Acionamento de Aceitar ou Recusar.  
**Pós-condições:** Status da Membership atualizado; lista de pendentes e acesso recalculados.

#### Fluxo principal

1. O treinador abre Solicitações pendentes da equipe.
2. A página lista os atletas com status pending.
3. O treinador escolhe Aceitar ou Recusar.
4. O cliente envia PATCH /api/teams/:teamId/requests/:athleteId; a API valida perfil, status, propriedade e existência do vínculo.
5. O servidor atualiza status e a interface informa “Solicitação aprovada.” ou “Solicitação recusada.”.

#### Fluxos alternativos

**FA-01 — Sem solicitações.** Início: passo 2. A página apresenta “Nenhuma solicitação”; encerra sem escrita.

**FA-02 — Recusar.** Início: passo 3. Envia rejected e retira o pedido da lista de pendentes; o atleta pode solicitar novamente.

**FA-03 — Pendente enviado pela API.** Início: passo 4. A API também aceita PENDING, além de APPROVED/REJECTED; não existe botão equivalente nessa página.

#### Fluxos de exceção

**FE-01 — Status desconhecido.** Início: passo 4. 400, “Status invalido.”; nenhuma alteração.

**FE-02 — Equipe ou solicitação ausente.** Início: passo 4. 404 “Equipe nao encontrada.” ou “Solicitacao nao encontrada.”; preserva os demais vínculos.

**FE-03 — Perfil atleta.** Início: passo 4. 403, “Apenas treinadores podem responder solicitacoes.”; sem alteração.

#### Regras de negócio relacionadas

Não existe associação automática a outro treinador; a aprovação é por equipe. A rota não limita a transição apenas a vínculos pendentes.

#### Requisitos associados

RF-017. Dependências funcionais: RF-016.

#### Evidências técnicas

src/paginas/treinador/SolicitacoesTreinador.jsx: responder; server/src/rotas/times.rotas.js: PATCH /:teamId/requests/:athleteId.

Testes relacionados: api.test.js; CT-08 (integração não executada).

### UC-018 — Consultar e pesquisar elenco

**Código:** UC-018  
**Nome:** Consultar e pesquisar elenco  
**Objetivo:** Localizar atletas aprovados e abrir seu acompanhamento na equipe.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria carregada.  
**Gatilho:** Acesso a Atletas ou pesquisa por nome.  
**Pós-condições:** Elenco filtrado e atleta autorizado selecionado quando solicitado.

#### Fluxo principal

1. O treinador abre Atletas.
2. A página obtém os atletas aprovados da equipe e mostra cartões com os dados do vínculo.
3. Quando disponível na página, o treinador informa parte do nome no campo de busca.
4. filterAthletesByName aplica comparação sem acentos e sem distinção de caixa, preservando a ordem.
5. O treinador seleciona um atleta e a URL identifica o acompanhamento individual.

#### Fluxos alternativos

**FA-01 — Busca vazia.** Início: passo 3. A lista integral é preservada; volta ao passo 5.

**FA-02 — Nenhuma correspondência.** Início: passo 4. A página mostra o estado de busca sem resultado; os dados originais não são alterados.

**FA-03 — Nenhum atleta aprovado.** Início: passo 2. O estado vazio orienta a composição do elenco; encerra sem abrir atleta.

#### Fluxos de exceção

**FE-01 — Atleta fora da equipe/URL inválida.** Início: passo 5. routeError bloqueia a página; não abre o primeiro atleta automaticamente.

**FE-02 — Sessão sem acesso.** Início: passo 1. A restauração não carrega dados da equipe alheia; acesso não é obtido por alterar a URL.

#### Regras de negócio relacionadas

A busca por nome é local ao elenco carregado; não pesquisa globalmente contas de atletas nem altera dados pessoais.

#### Requisitos associados

RF-018. Dependências funcionais: RF-017.

#### Evidências técnicas

src/paginas/treinador/AtletasTreinador.jsx; src/utils/athleteSearch.js: filterAthletesByName; src/utils/selectors.js: getApprovedAthletes; src/services/navigation.js.

Testes relacionados: athlete-search.test.js; athlete-components.test.js; navigation.test.js.

### UC-019 — Editar número e posição do vínculo

**Código:** UC-019  
**Nome:** Editar número e posição do vínculo  
**Objetivo:** Atualizar identificação esportiva do atleta dentro da equipe.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Vínculo existente em equipe própria.  
**Gatilho:** Salvamento da edição do atleta.  
**Pós-condições:** Membership.number/position atualizados; conta pessoal e snapshots históricos preservados.

#### Fluxo principal

1. O treinador abre o atleta no elenco e a edição de dados esportivos.
2. Informa número e posição.
3. O cliente envia PATCH /api/teams/:teamId/athletes/:athleteId.
4. A API verifica propriedade da equipe, aplica membershipPatch conforme modalidade e atualiza Membership.
5. A interface atualiza os dados exibidos do vínculo.

#### Fluxos alternativos

**FA-01 — Número removido.** Início: passo 2. null ou texto vazio remove o número; zero continua um número válido.

**FA-02 — Outra modalidade.** Início: passo 2. A posição é texto livre até 191 caracteres nas modalidades diferentes de futsal; no futsal é uma das quatro opções.

**FA-03 — PATCH parcial.** Início: passo 3. Campos omitidos são preservados; não é necessário reenviar ambos.

#### Fluxos de exceção

**FE-01 — Posição de futsal inválida.** Início: passo 4. 400, “Selecione uma posição válida para Futsal: Goleiro, Fixo, Pivô, Ala.”; vínculo não é atualizado.

**FE-02 — Número inválido.** Início: passo 4. 400 “Número inválido.” para negativo, fração ou valor acima de 2147483647; sem alteração.

**FE-03 — Equipe/vínculo inexistente ou perfil incorreto.** Início: passo 4. Equipe fora do escopo: 404; vínculo ausente: P2025 → 404 “Registro não encontrado.”; atleta editando: 403 “Apenas treinadores podem editar dados do vínculo.”.

#### Regras de negócio relacionadas

Posição e número pertencem ao vínculo e podem variar por equipe. Alterar a posição atual não altera avaliações já registradas.

#### Requisitos associados

RF-019. Dependências funcionais: RF-017.

#### Evidências técnicas

src/paginas/treinador/AtletasTreinador.jsx; shared/contracts.js: membershipPatch; shared/positions.js; server/src/rotas/times.rotas.js: PATCH /:teamId/athletes/:athleteId.

Testes relacionados: contracts.test.js; positions.test.js; position-evaluations.test.js.

### UC-020 — Remover atleta da equipe

**Código:** UC-020  
**Nome:** Remover atleta da equipe  
**Objetivo:** Encerrar o vínculo de um atleta sem apagar sua conta.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Vínculo existente em equipe própria.  
**Gatilho:** Acionamento de Remover atleta.  
**Pós-condições:** Membership excluída; conta e registros históricos de treino preservados.

#### Fluxo principal

1. O treinador abre o atleta no elenco e aciona Remover atleta.
2. A interface solicita confirmação.
3. Após confirmar, envia DELETE /api/teams/:teamId/athletes/:athleteId.
4. A API usa deleteMany com filtro de propriedade da equipe e responde 204.
5. O cliente atualiza o elenco e deixa de apresentar o vínculo removido.

#### Fluxos alternativos

**FA-01 — Cancelamento.** Início: passo 2. Encerra sem enviar requisição e mantém o vínculo.

#### Fluxos de exceção

**FE-01 — Vínculo inexistente ou de equipe alheia.** Início: passo 4. count=0 produz 404 “Vínculo não encontrado.”; nenhum outro vínculo é removido.

**FE-02 — Falha de rede.** Início: passo 3. runUiAction apresenta a mensagem recebida; o fluxo não confirma remoção. A resposta de rede não permite inferir se o servidor chegou a concluir a operação.

#### Regras de negócio relacionadas

Não há cascade de Membership para TrainingRecord; o histórico do atleta permanece, embora o acesso do atleta aos treinos dependa de vínculo aprovado vigente.

#### Requisitos associados

RF-020. Dependências funcionais: RF-017.

#### Evidências técnicas

src/paginas/treinador/AtletasTreinador.jsx: remoção; server/src/rotas/times.rotas.js: DELETE /:teamId/athletes/:athleteId; prisma/schema.prisma.

Testes relacionados: CT-10; scenarios-40.js (não executados).

### UC-021 — Sair de equipe

**Código:** UC-021  
**Nome:** Sair de equipe  
**Objetivo:** Remover o próprio vínculo de uma equipe aprovada.  
**Ator principal:** Atleta.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe aprovada presente no lobby do atleta.  
**Gatilho:** Acionamento de Sair da equipe.  
**Pós-condições:** Vínculo removido e equipe deixa de constar no lobby aprovado; histórico persistido não é apagado.

#### Fluxo principal

1. O atleta abre Equipes e identifica a equipe desejada.
2. Aciona Sair da equipe; o diálogo informa que o histórico será preservado.
3. Confirma a saída.
4. O cliente envia DELETE /api/teams/:teamId/athletes/:athleteId com o próprio id; a API remove o vínculo e retorna 204.
5. A interface atualiza a lista e informa “Você saiu da equipe ...”.

#### Fluxos alternativos

**FA-01 — Cancelamento.** Início: passo 3. Fecha a confirmação sem requisição e retorna ao lobby.

#### Fluxos de exceção

**FE-01 — Id de outra pessoa.** Início: passo 4. 403, “Voce nao tem permissao para remover este vinculo.”; não remove vínculo de terceiros.

**FE-02 — Vínculo já removido.** Início: passo 4. 404 “Vínculo não encontrado.”; o feedback apresenta a resposta e não confirma nova exclusão.

**FE-03 — API indisponível.** Início: passo 4. Exibe a mensagem de rede e libera o botão ao finalizar; não garante revogação do vínculo.

#### Regras de negócio relacionadas

Preservação no banco não significa acesso do atleta depois da saída; visibleTrainings exige Membership APPROVED.

#### Requisitos associados

RF-021. Dependências funcionais: RF-017.

#### Evidências técnicas

src/paginas/atleta/Lobby.jsx: leaveTeam; server/src/rotas/times.rotas.js: DELETE /:teamId/athletes/:athleteId; server/src/lib/acesso.js.

Testes relacionados: CT-10; integration-check.js (não executados).

## Treinos e registros

### UC-022 — Cadastrar treino

**Código:** UC-022  
**Nome:** Cadastrar treino  
**Objetivo:** Criar treino e registros dos atletas aprovados da equipe.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria existente; sessão válida.  
**Gatilho:** Envio do formulário Novo treino.  
**Pós-condições:** Training e registros iniciais persistidos; página abre sua revisão.

#### Fluxo principal

1. O treinador abre Novo treino.
2. Informa data, tipo e descrição opcional.
3. O hook reúne atletas aprovados e envia POST /api/trainings com registros inicialmente presentes, sem notas.
4. A API valida data, tipo, equipe, ausência de duplicação e aprovação dos atletas e cria os dados em transação Serializable.
5. A API retorna 201; a interface abre o treino e informa “Treino cadastrado.”.

#### Fluxos alternativos

**FA-01 — Tipos distintos.** Início: passo 2. Escolhe Físico, Coletivo, Misto ou Partida, normalizados para o enum; segue ao passo 3.

**FA-02 — Equipe sem atletas.** Início: passo 3. A API aceita records=[]; o treino pode existir sem registros. A revisão apresenta “Nenhum participante disponível.”.

#### Fluxos de exceção

**FE-01 — Dados ausentes ou malformados.** Início: passo 4. 400 “Informe data, equipe e tipo do treino.”, “Data inválida.”, “Tipo de treino inválido.” ou “Atleta repetido no treino.” conforme condição; rollback.

**FE-02 — Atleta sem aprovação.** Início: passo 4. 404 “Atleta aprovado não encontrado nesta equipe.”; nenhum treino parcial é criado.

**FE-03 — Equipe alheia ou perfil atleta.** Início: passo 4. Equipe não encontrada no escopo: 404 “Equipe não encontrada.”; atleta: 403 “Apenas treinadores podem criar treinos.”.

#### Regras de negócio relacionadas

O formulário não cria notas automaticamente; 5 pertence ao rascunho de revisão e só vira avaliação após confirmação. A API permite payloads com avaliação na criação sob as validações próprias; a interface segue o fluxo em duas fases.

#### Requisitos associados

RF-022. Dependências funcionais: RF-009.

#### Evidências técnicas

src/paginas/treinador/treinamentosPagina.jsx: adicionarTreino; src/hooks/useWebKoreData.js: addTraining; server/src/rotas/treinamentos.rotas.js: POST /; server/src/lib/avaliacoes.js: recordContext.

Testes relacionados: athlete-components.test.js; CT-11/CT-13 (integração não executada).

### UC-023 — Consultar histórico e detalhes de treinos

**Código:** UC-023  
**Nome:** Consultar histórico e detalhes de treinos  
**Objetivo:** Consultar presença, notas, medidas e contexto de um treino.  
**Ator principal:** Treinador ou atleta autorizado.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Sessão válida; treinador proprietário ou atleta aprovado com registro próprio.  
**Gatilho:** Abertura de Treinos, histórico individual ou link de treino.  
**Pós-condições:** Detalhes do treino autorizado exibidos; consulta não altera os registros.

#### Fluxo principal

1. O usuário abre a lista de treinos da equipe ou seu histórico individual.
2. A aplicação seleciona os treinos autorizados e os ordena; a API oferece GET /api/trainings/team/:teamId.
3. O usuário abre um treino.
4. TrainingDetails ou TrainingReview mostra os registros disponíveis; para atleta, somente seu registro.
5. O usuário recolhe os detalhes ou retorna à lista.

#### Fluxos alternativos

**FA-01 — Sem treinos.** Início: passo 2. Mostra estado vazio e não cria registros fictícios.

**FA-02 — Registro sem avaliação.** Início: passo 3. A consulta diferencia presença, ausência e falta de notas; não fabrica média.

**FA-03 — Treinador revisa treino.** Início: passo 4. A área oferece edição de presença e avaliação, detalhada nos UC-024 a UC-027; a consulta termina ao iniciar a edição.

#### Fluxos de exceção

**FE-01 — Vínculo não aprovado/equipe alheia.** Início: passo 2. GET retorna 404 “Equipe nao encontrada.”; atleta não obtém histórico dos demais.

**FE-02 — URL de treino inexistente ou de outra equipe.** Início: passo 3. routeError impede a abertura e apresenta página indisponível; não substitui por outro treino.

**FE-03 — Falha de consulta.** Início: passo 2. sendError usa “Erro ao buscar treinos.” em erro inesperado; cliente mostra a falha da API, sem assumir lista vazia como sucesso.

#### Regras de negócio relacionadas

Treinador consulta treinos próprios; atleta precisa de vínculo aprovado e registro individual no treino. Data, tipo e descrição não possuem rota de edição de Training após a criação.

#### Requisitos associados

RF-023. Dependências funcionais: RF-022.

#### Evidências técnicas

src/componentes/charts/HistoricoTreinos.jsx; src/paginas/treinador/treinamentosPagina.jsx; server/src/rotas/treinamentos.rotas.js: GET /team/:teamId; server/src/lib/acesso.js.

Testes relacionados: athlete-components.test.js; navigation.test.js; CT-15/CT-19 (integração não executada).

### UC-024 — Atualizar presença do atleta

**Código:** UC-024  
**Nome:** Atualizar presença do atleta  
**Objetivo:** Corrigir presença individual em treino existente.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Registro do atleta em treino próprio.  
**Gatilho:** Alteração de presença e acionamento de Salvar registro.  
**Pós-condições:** TrainingRecord.present atualizado; indicadores passam a considerar a presença registrada.

#### Fluxo principal

1. O treinador abre a revisão do treino.
2. Seleciona o participante e altera sua presença.
3. Aciona salvar; TrainingReview envia PATCH /api/trainings/:trainingId/athletes/:athleteId com present.
4. A API valida booleano, propriedade do treino e existência do registro e executa a alteração em transação.
5. O cliente atualiza o estado e confirma o registro salvo.

#### Fluxos alternativos

**FA-01 — Marcar ausente.** Início: passo 2. A UI oculta a edição das notas e não envia nova avaliação/medidas; notas antigas não são apagadas por simplesmente alterar present.

**FA-02 — Nenhuma mudança.** Início: passo 3. TrainingReview ignora a linha sem alteração e não envia PATCH desnecessário.

#### Fluxos de exceção

**FE-01 — Presença não booleana.** Início: passo 4. 400 “Presença deve ser true ou false.”; sem persistência.

**FE-02 — Treino ou registro ausente.** Início: passo 4. 404 “Treino não encontrado.” ou “Registro não encontrado.”; nenhuma linha é criada automaticamente.

**FE-03 — Falha após salvar outro participante.** Início: passo 3. O salvamento da tela é sequencial por atleta, não uma transação global; a mensagem informa quantos registros já foram salvos e preserva os demais rascunhos para tentar novamente.

#### Regras de negócio relacionadas

Ausências são ignoradas no cálculo de notas mesmo se houver avaliação histórica; o PATCH só de presença preserva a avaliação existente.

#### Requisitos associados

RF-024. Dependências funcionais: RF-022.

#### Evidências técnicas

src/componentes/ui/RevisaoTreino.jsx: save; server/src/rotas/treinamentos.rotas.js: PATCH /:trainingId/athletes/:athleteId; shared/evaluations.js: recordScore.

Testes relacionados: athlete-performance.test.js; athlete-components.test.js; CT-12/CT-14 (integração não executada).

### UC-025 — Registrar e revisar avaliação qualitativa

**Código:** UC-025  
**Nome:** Registrar e revisar avaliação qualitativa  
**Objetivo:** Persistir notas coerentes com o perfil esportivo e seu histórico.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Registro presente em treino próprio; posição válida no futsal.  
**Gatilho:** Confirmação da revisão e salvamento das notas.  
**Pós-condições:** Evaluation e critérios persistidos; nota calculada conforme a origem da avaliação.

#### Fluxo principal

1. O treinador abre o treino e seleciona o participante presente.
2. A revisão carrega os critérios históricos ou do perfil aplicável e apresenta rascunho inicial de notas.
3. O treinador ajusta as notas, confirma a revisão e aciona salvar.
4. O cliente envia ratings no PATCH individual; prepareEvaluation valida nomes, valores, posição e perfil.
5. A API salva a avaliação e os snapshots em transação; a tela distingue avaliação salva de avaliações ainda pendentes.

#### Fluxos alternativos

**FA-01 — Avaliação WEIGHTED histórica.** Início: passo 2. A edição usa os critérios e pesos gravados e mantém o cálculo ponderado; não converte silenciosamente para média simples.

**FA-02 — Modalidade legada.** Início: passo 2. Usa evaluationDataFromRatings e até quatro campos qualitativos de notas inteiras entre 0 e 10; segue ao passo 4.

**FA-03 — Rascunho não confirmado.** Início: passo 3. Ao salvar o registro, a linha sem confirmação não envia nova avaliação e permanece pendente; encerra sem transformar 5 em nota persistida.

**FA-04 — Edição parcial.** Início: passo 4. Notas anteriores são combinadas com ratings enviados; critérios históricos são mantidos.

#### Fluxos de exceção

**FE-01 — Ausente avaliado.** Início: passo 4. 400 “Atletas ausentes não podem ser avaliados.” no PATCH; criação com avaliação também recusa ausência.

**FE-02 — Sem posição/perfil incompatível.** Início: passo 4. 400 “Defina a posição do atleta antes de avaliá-lo no futsal.” ou “O perfil não corresponde à posição registrada do atleta.”; rollback.

**FE-03 — Notas incompletas ou inválidas.** Início: passo 4. 400 “Preencha todos os critérios da avaliação.”, “Nota deve estar entre 0 e 10.” ou erro de critério do contrato legado; o rascunho permanece para correção.

#### Regras de negócio relacionadas

Novas avaliações de futsal usam AVERAGE e média aritmética dos qualitativos; aceitam decimais. WEIGHTED preserva regra antiga; medidas não participam da nota. Cada PATCH é atômico; a tela salva participantes sequencialmente.

#### Requisitos associados

RF-025. Dependências funcionais: RF-019, RF-022.

#### Evidências técnicas

src/componentes/ui/RevisaoTreino.jsx; src/utils/evaluationDraft.js; shared/evaluations.js: arithmeticEvaluation/weightedEvaluation; server/src/lib/avaliacoes.js: prepareEvaluation; server/src/rotas/treinamentos.rotas.js.

Testes relacionados: position-evaluations.test.js; ratings.test.js; athlete-components.test.js; CT-13/CT-14/CT-16 (integração não executada).

### UC-026 — Registrar medidas quantitativas

**Código:** UC-026  
**Nome:** Registrar medidas quantitativas  
**Objetivo:** Registrar contagens observadas sem confundi-las com notas.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Registro de treino próprio; no futsal, posição/perfil válido e presença para novas medidas.  
**Gatilho:** Edição de medidas e salvamento.  
**Pós-condições:** TrainingMeasurement ou SportMetric atualizado com zero, inteiro observado ou ausência de informação.

#### Fluxo principal

1. O treinador abre o participante no treino e os campos quantitativos disponíveis.
2. Preenche contagens ou deixa campos como não informados.
3. O cliente envia measurements por id de critério, ou metrics por nome no contrato legado.
4. A API valida o perfil, ids, inteiros e presença; preserva o contexto histórico e salva em transação.
5. A interface apresenta as medidas e os indicadores de cobertura atualizados.

#### Fluxos alternativos

**FA-01 — Zero observado.** Início: passo 2. Salva 0, distinguindo-o de null; segue ao passo 3.

**FA-02 — Medidas já inicializadas.** Início: passo 4. Utiliza os critérios gravados no registro, em vez de substituir pela configuração atual.

**FA-03 — Modelo legado.** Início: passo 3. Métricas de outras modalidades usam SportMetric; null é convertido ao sentinela -1 na persistência e retorna como null na API.

#### Fluxos de exceção

**FE-01 — Valor inválido.** Início: passo 4. 400 “Medidas devem ser contagens inteiras não negativas ou não informadas.”; sem persistência de fração/negativo/excesso.

**FE-02 — Critério de outro perfil.** Início: passo 4. 400 “Medida não pertence ao perfil registrado para este atleta.”; rollback.

**FE-03 — Ausência ou modalidade incompatível.** Início: passo 4. 400 “Atletas ausentes não podem receber medidas.” ou “Medidas por perfil são exclusivas do futsal.” conforme payload.

**FE-04 — Conflito em métrica legada.** Início: passo 4. Se expectedMetrics diverge do valor persistido: 409 “A métrica foi alterada em outra operação. Atualize o painel e tente novamente.”; rollback do PATCH.

#### Regras de negócio relacionadas

Contagens podem ser maiores que 10 e não alteram a nota qualitativa. O controle expectedMetrics é opcional e aplica-se ao contrato de métricas legadas, sem garantir o mesmo controle a todo campo.

#### Requisitos associados

RF-026. Dependências funcionais: RF-022.

#### Evidências técnicas

shared/evaluations.js: validateMeasurements; server/src/lib/avaliacoes.js: prepareMeasurements; server/src/lib/metricas.js; server/src/rotas/treinamentos.rotas.js: PATCH; src/componentes/ui/RevisaoTreino.jsx.

Testes relacionados: position-evaluations.test.js; coach-performance.test.js; individual-evolution.test.js; CT-14/CT-17 (integração não executada).

### UC-027 — Registrar estatísticas do goleiro

**Código:** UC-027  
**Nome:** Registrar estatísticas do goleiro  
**Objetivo:** Salvar observações específicas e consultar eficiências calculadas.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Registro de goleiro de futsal em treino próprio.  
**Gatilho:** Salvamento de Estatísticas do goleiro (opcionais).  
**Pós-condições:** GoalkeeperStats atualizado e indicadores derivados disponíveis quando há pares válidos.

#### Fluxo principal

1. O treinador abre um participante cujo registro é de goleiro.
2. Expande Estatísticas do goleiro e informa apenas os dados observados.
3. O formulário valida a combinação e envia goalkeeperStats no PATCH individual.
4. prepareStats combina campos anteriores e novos e valida as relações entre contagens.
5. A API persiste e o cliente apresenta estatísticas e eficiências com cobertura.

#### Fluxos alternativos

**FA-01 — Observação parcial.** Início: passo 2. Campos não informados ficam null; indicadores sem denominador positivo e par completo ficam sem dados.

**FA-02 — Limpar observação.** Início: passo 2. Campo vazio torna-se null; o PATCH preserva os campos não enviados.

**FA-03 — Agregação de vários treinos.** Início: passo 5. Indicadores agregados somam pares válidos e calculam a razão; não fazem média simples de percentuais de treinos.

#### Fluxos de exceção

**FE-01 — Perfil diferente.** Início: passo 4. 400 “Estatísticas de goleiro exigem um registro de goleiro de futsal.”; sem gravação.

**FE-02 — Contagens inconsistentes.** Início: passo 4. 400 “Finalizações no alvo devem ser iguais a defesas + gols sofridos.” quando os três existem; sucessos acima das tentativas retornam “Ações bem-sucedidas não podem ultrapassar o total de tentativas.”.

**FE-03 — Estatística desconhecida ou inválida.** Início: passo 3. 400 para chave desconhecida, fração ou valor negativo; o formulário mostra a mensagem e mantém edição.

#### Regras de negócio relacionadas

Estatísticas são opcionais e separadas das notas e das medidas configuráveis. A rota não impõe à alteração de goalkeeperStats a mesma proibição explícita de ausência usada para ratings/measurements; agregações excluem ausentes. Isso é uma assimetria a validar.

#### Requisitos associados

RF-027. Dependências funcionais: RF-019, RF-022.

#### Evidências técnicas

src/componentes/ui/AvaliacaoPosicao.jsx: PositionEvaluationEditor/GoalkeeperSummary; server/src/lib/avaliacoes.js: prepareStats; shared/evaluations.js: validateGoalkeeperStats/aggregateGoalkeeperStats.

Testes relacionados: position-evaluations.test.js; individual-evolution.test.js; CT-17 (integração não executada).

### UC-028 — Excluir treino

**Código:** UC-028  
**Nome:** Excluir treino  
**Objetivo:** Remover um treino e os registros associados.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Treino pertencente à equipe do treinador.  
**Gatilho:** Acionamento de Excluir treino.  
**Pós-condições:** Training e dependentes removidos; indicadores recalculados na atualização do estado.

#### Fluxo principal

1. O treinador localiza o treino no histórico.
2. Aciona excluir e lê a confirmação de remoção dos registros.
3. Confirma a operação; o cliente envia DELETE /api/trainings/:trainingId.
4. A API exclui por id e propriedade da equipe; cascatas removem registros, avaliações, medidas e estatísticas.
5. A API retorna 204; a interface volta à lista com “Treino excluído.”.

#### Fluxos alternativos

**FA-01 — Cancelamento.** Início: passo 3. Não envia DELETE; retorna ao histórico com o treino preservado.

#### Fluxos de exceção

**FE-01 — Treino ausente ou alheio.** Início: passo 4. count=0 retorna 404 “Treino nao encontrado.”; nenhum treino alheio é removido.

**FE-02 — Perfil atleta.** Início: passo 3. 403 “Apenas treinadores podem excluir treinos.”; sem escrita.

**FE-03 — Erro inesperado.** Início: passo 4. sendError usa 500 “Erro ao excluir treino.”; a tela apresenta a falha sem confirmar exclusão.

#### Regras de negócio relacionadas

Não existe lixeira nem desfazer a exclusão no código. Recalcular o painel usa o estado retornado após a operação.

#### Requisitos associados

RF-028. Dependências funcionais: RF-022.

#### Evidências técnicas

src/paginas/treinador/treinamentosPagina.jsx: deletarTreino; server/src/rotas/treinamentos.rotas.js: DELETE /:trainingId; prisma/schema.prisma.

Testes relacionados: api.test.js verifica proibição ao atleta; scenarios-40.js prevê exclusões (não executado).

## Acompanhamento e exportação

### UC-029 — Consultar evolução individual

**Código:** UC-029  
**Nome:** Consultar evolução individual  
**Objetivo:** Consultar presenças, notas e evolução no histórico autorizado.  
**Ator principal:** Treinador para atleta de equipe própria; atleta para si.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe autorizada e dados carregados.  
**Gatilho:** Acesso ao painel individual e alteração de filtros.  
**Pós-condições:** Gráficos, indicadores e tabela exibem somente os registros pertinentes, sem modificar notas.

#### Fluxo principal

1. O usuário abre seu painel de Dados ou o acompanhamento do atleta no elenco.
2. O sistema seleciona registros do atleta e da equipe e calcula presença, média e quantidade de avaliações.
3. O usuário escolhe período e critérios disponíveis no componente da página.
4. As funções de evolução filtram observações válidas, preservam zero e diferenciam ausência, falta de dados e avaliações.
5. O sistema apresenta gráfico/resumo; no painel detalhado do treinador, oferece tabela e abertura do treino.

#### Fluxos alternativos

**FA-01 — Painel detalhado do treinador.** Início: passo 3. Oferece média, qualitativas, quantitativas e estatísticas de goleiro, com períodos 30/90 dias ou histórico completo; valores de outros perfis ficam no histórico.

**FA-02 — Dados insuficientes.** Início: passo 2. Sem notas válidas não exibe tendência inventada; uma avaliação não sustenta comparação temporal.

**FA-03 — Painel do próprio atleta.** Início: passo 3. Usa EvolutionChart e PerformanceSummary; os controles não são idênticos ao DashboardAtleta detalhado do treinador. Goleiro também recebe GoalkeeperSummary.

#### Fluxos de exceção

**FE-01 — Equipe/atleta sem acesso.** Início: passo 1. routeError impede a página; o filtro do servidor não inclui registros de terceiros.

**FE-02 — Registro inconsistente.** Início: passo 4. Funções descartam valores inválidos e mantêm lacunas/avisos; isso não corrige os dados persistidos nem garante detecção de toda inconsistência.

#### Regras de negócio relacionadas

Média usa registros avaliados válidos e presentes; zero é válido. Consulta é análise descritiva, sem predição ou comprovação de melhoria esportiva.

#### Requisitos associados

RF-029. Dependências funcionais: RF-023, RF-025.

#### Evidências técnicas

src/paginas/atleta/PainelAtleta.jsx; src/componentes/charts/DashboardAtleta.jsx; src/utils/individualEvolution.js; src/utils/athletePerformance.js; src/componentes/ui/ResumoDesempenho.jsx.

Testes relacionados: individual-evolution.test.js; athlete-performance.test.js; athlete-components.test.js; CT-18 (integração não executada).

### UC-030 — Consultar indicadores e evolução da equipe

**Código:** UC-030  
**Nome:** Consultar indicadores e evolução da equipe  
**Objetivo:** Acompanhar presença, médias, último treino e medidas coletivas.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria selecionada.  
**Gatilho:** Acesso à Home da equipe.  
**Pós-condições:** Painel coletivo calculado a partir dos registros carregados.

#### Fluxo principal

1. O treinador abre a Home da equipe.
2. O sistema seleciona os treinos da equipe e calcula resumo geral e último treino.
3. No futsal, o treinador alterna visão geral, jogadores de linha e goleiros.
4. teamPerformance e os agregadores selecionam os registros e as medidas da função aplicável.
5. Gráfico coletivo, KPIs, coberturas e destaques são exibidos.

#### Fluxos alternativos

**FA-01 — Outra modalidade.** Início: passo 3. Usa os critérios e métricas legados da equipe; não apresenta os dois perfis específicos do futsal.

**FA-02 — Sem treinos ou avaliações.** Início: passo 2. Diferencia ausência de treino de treino sem notas e mantém estado vazio, sem substituir por média zero.

**FA-03 — Abrir último treino.** Início: passo 5. O treinador segue pelo vínculo ao treino para consultar/revisar; encerra o painel e inicia UC-023.

#### Fluxos de exceção

**FE-01 — Equipe indisponível.** Início: passo 1. A navegação rejeita a rota ou apresenta ausência de seleção; não agrega dados de outra equipe.

**FE-02 — Valores ausentes.** Início: passo 4. Somente observações válidas entram nas médias; medidas mostram cobertura e “Sem dados” quando não observadas. Não há alerta de banco específico porque o cálculo é local ao estado carregado.

#### Regras de negócio relacionadas

Média coletiva não equivale a média simples de médias de treinos com populações diferentes; os utilitários dão peso por registro avaliado. Agregações mantêm zero e separam funções.

#### Requisitos associados

RF-030. Dependências funcionais: RF-023, RF-025.

#### Evidências técnicas

src/paginas/treinador/PrincipalTreinador.jsx: TeamHome; src/utils/teamPerformance.js: teamPerformance/positionMeasurements; src/utils/lastTraining.js; src/componentes/charts/GraficoEvolucaoEquipe.jsx.

Testes relacionados: coach-performance.test.js; team-evolution.test.js; last-training.test.js; athlete-highlights.test.js; CT-18 (integração não executada).

### UC-031 — Consultar rankings de médias

**Código:** UC-031  
**Nome:** Consultar rankings de médias  
**Objetivo:** Comparar médias válidas dentro do contexto da equipe e do perfil.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria selecionada e treinos carregados.  
**Gatilho:** Consulta ao ranking e escolha de período.  
**Pós-condições:** Lista ordenada ou aviso de avaliações insuficientes apresentado.

#### Fluxo principal

1. O treinador abre Melhores médias na Home.
2. Seleciona Histórico completo ou Último treino.
3. O sistema calcula os candidatos e suas notas elegíveis.
4. No futsal, separa Jogadores de linha e Goleiros e ordena média, quantidade de avaliações e id para desempate.
5. A interface mostra inicialmente três posições por grupo e permite expandir a lista.

#### Fluxos alternativos

**FA-01 — Último treino.** Início: passo 2. Utiliza o treino mais recente com mínimo de uma avaliação; não aplica o mínimo de três do histórico completo do futsal.

**FA-02 — Outra modalidade.** Início: passo 3. Usa getAthleteRanking, sem impor a regra específica de perfis de futsal.

**FA-03 — Ver mais/Mostrar menos.** Início: passo 5. Com mais de três candidatos, expande ou recolhe sem alterar dados.

**FA-04 — Nenhum elegível.** Início: passo 3. Mostra “Ainda não há avaliações suficientes.” ou “Nenhuma avaliação válida no último treino.”.

#### Fluxos de exceção

**FE-01 — Registros sem nota/perfil válido.** Início: passo 3. São excluídos da elegibilidade; não recebem nota zero fictícia. Não foi identificado tratamento de exceção próprio do ranking além dos filtros de validade e proteção da página.

#### Regras de negócio relacionadas

Histórico de futsal exige ao menos três avaliações válidas por função; legados sem contexto não são incluídos artificialmente. Ranking não é previsão nem avaliação médica.

#### Requisitos associados

RF-031. Dependências funcionais: RF-030.

#### Evidências técnicas

shared/evaluations.js: MIN_RANKING_EVALUATIONS/positionRankings; src/paginas/treinador/RankingMedias.jsx: AverageRankings; src/utils/athleteHighlights.js; server/src/rotas/autenticacao.rotas.js: teamRankings.

Testes relacionados: position-evaluations.test.js; athlete-highlights.test.js.

### UC-032 — Exportar relatório CSV

**Código:** UC-032  
**Nome:** Exportar relatório CSV  
**Objetivo:** Obter os registros de treinos da equipe em arquivo de planilha.  
**Ator principal:** Treinador proprietário.  
**Atores secundários:** nenhum ator externo adicional identificado no fluxo; API, banco e navegador participam como componentes do sistema.  
**Pré-condições:** Equipe própria e estado carregado na página de configurações.  
**Gatilho:** Acionamento de Exportar relatório.  
**Pós-condições:** Arquivo CSV solicitado ao navegador com os dados disponíveis da equipe.

#### Fluxo principal

1. O treinador abre Configurações da equipe.
2. Aciona Exportar relatório.
3. teamReportRows reúne equipe, modalidade, atleta, data, tipo, presença, média, métricas, posição, origem, critérios, estatísticas, indicadores e ids.
4. downloadTeamReport escapa as células, usa separador ponto e vírgula, BOM UTF-8 e cria um Blob.
5. Um link temporário solicita o download webkore-<código>-relatorio.csv e a URL é revogada.

#### Fluxos alternativos

**FA-01 — Equipe sem registros.** Início: passo 3. O arquivo contém o cabeçalho, sem inventar linhas.

**FA-02 — Atleta removido/conta ausente no estado.** Início: passo 3. O relatório usa athleteId como identificação quando não encontra o nome.

**FA-03 — Campo não informado.** Início: passo 3. Representa ausência com expressões como “Não informado”, “Sem dados” ou célula vazia conforme coluna; preserva zero observado.

#### Fluxos de exceção

**FE-01 — Equipe ausente na chamada direta.** Início: passo 3. downloadTeamReport retorna sem produzir arquivo.

**FE-02 — Texto com potencial de fórmula.** Início: passo 4. csvCell prefixa apóstrofo para início, inclusive após espaços, com =, +, @ ou - e duplica aspas; o texto é exportado sem ser tratado como fórmula pelo formato gerado.

**FE-03 — Falha do navegador no download.** Início: passo 5. Não foi encontrado catch próprio nem confirmação de conclusão do download nessa função; não se pode afirmar que falhas de Blob/link são apresentadas ao usuário de forma específica.

#### Regras de negócio relacionadas

Exportação ocorre no cliente com o estado já carregado, sem endpoint de relatório, PDF ou Excel nativo. A filtragem de acesso depende da sessão e dos dados recebidos; não há trilha específica de auditoria do arquivo baixado.

#### Requisitos associados

RF-032. Dependências funcionais: RF-023.

#### Evidências técnicas

src/paginas/treinador/ConfigsTreinador.jsx: botão Exportar relatório; src/services/reports.js: teamReportRows/csvCell/downloadTeamReport.

Testes relacionados: reports.test.js; position-evaluations.test.js; integration-check.js (não executado).
