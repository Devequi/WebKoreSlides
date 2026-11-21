# Requisitos funcionais

Catálogo do comportamento encontrado em 20/11/2026. As prioridades são classificação analítica para o TCC, considerando a finalidade do sistema, e não uma decisão formal de backlog comprovada. Cada RF corresponde ao UC de mesmo número; as evidências e o estado da implementação constam no documento 07.

| NÚMERO DO REQUISITO | Descrição | Nome do requisito | Prioridade | Dependência |
|---|---|---|---|---|
| RF-001 | O sistema deve permitir o cadastro de treinador ou atleta, exigindo nascimento válido para atleta e aceite de dados na interface, e emitindo sessão após resposta completa; o aceite não é validado ou persistido pela API. | Cadastrar conta | Essencial | Nenhuma |
| RF-002 | O sistema deve autenticar conta por e-mail, senha e perfil selecionado e disponibilizar o estado autorizado. | Entrar na conta | Essencial | RF-001 |
| RF-003 | O sistema deve restaurar e atualizar a sessão pela API e rejeitar a aplicação de respostas antigas sobre uma sessão substituída. | Restaurar e atualizar sessão | Essencial | RF-002 |
| RF-004 | O sistema deve revogar a sessão atual no servidor e limpar a sessão local após confirmação ou invalidação. | Encerrar sessão | Essencial | RF-002 |
| RF-005 | O sistema deve permitir consultar e editar os dados da própria conta independentemente de equipe, exigindo senha atual para mudança de e-mail. | Consultar e editar Meu Perfil | Importante | RF-002 |
| RF-006 | O sistema deve permitir mudar a senha com confirmação da senha atual e exigir novo login após revogar todas as sessões; a interface expõe a operação ao treinador e a API a ambos os perfis. | Alterar senha | Essencial | RF-002 |
| RF-007 | O sistema deve permitir excluir a própria conta por API e, para treinador, pela interface com confirmação, removendo suas equipes quando existentes. | Excluir própria conta | Importante | RF-002 |
| RF-008 | O sistema deve listar e selecionar equipes próprias do treinador ou aprovadas para o atleta e rejeitar rotas fora do escopo. | Listar e selecionar equipes | Essencial | RF-002 |
| RF-009 | O sistema deve permitir ao treinador criar equipe de uma das cinco modalidades aceitas, com código único e critérios iniciais. | Criar equipe | Essencial | RF-002 |
| RF-010 | O sistema deve permitir ao proprietário atualizar nome e modalidade da equipe sem reescrever snapshots de avaliações anteriores. | Editar dados da equipe | Importante | RF-009 |
| RF-011 | O sistema deve permitir ao treinador consultar e copiar o código da equipe quando o navegador disponibilizar a área de transferência. | Consultar e copiar código da equipe | Desejável | RF-009 |
| RF-012 | O sistema deve permitir ao proprietário excluir equipe com vínculos e treinos, preservando as contas dos atletas. | Excluir equipe | Importante | RF-009 |
| RF-013 | O sistema deve permitir configurar critérios objetivos e até quatro qualitativos das modalidades legadas, respeitando as restrições do histórico. | Configurar critérios das outras modalidades | Importante | RF-009 |
| RF-014 | O sistema deve permitir configurar dois perfis independentes de futsal com até quatro critérios qualitativos e quatro quantitativos por perfil e arquivar critérios removidos. | Configurar perfis de avaliação do futsal | Essencial | RF-009 |
| RF-015 | O sistema deve permitir ao atleta localizar equipe por código exato normalizado sem expor dados de desempenho de terceiros. | Buscar equipe por código | Essencial | RF-002 |
| RF-016 | O sistema deve permitir ao atleta solicitar vínculo e reenviar solicitação rejeitada sem duplicar o par equipe/atleta. | Solicitar vínculo com equipe | Essencial | RF-015 |
| RF-017 | O sistema deve permitir ao treinador proprietário aprovar ou recusar solicitações da equipe e atualizar o acesso segundo o status. | Responder solicitações de vínculo | Essencial | RF-016 |
| RF-018 | O sistema deve permitir ao treinador consultar o elenco aprovado, filtrar nomes localmente e selecionar atleta pertencente à equipe. | Consultar e pesquisar elenco | Importante | RF-017 |
| RF-019 | O sistema deve permitir ao treinador atualizar número e posição no vínculo, limitando futsal a Goleiro, Fixo, Pivô e Ala. | Editar número e posição do vínculo | Essencial | RF-017 |
| RF-020 | O sistema deve permitir ao proprietário remover vínculo de atleta sem apagar sua conta ou os registros históricos de treino. | Remover atleta da equipe | Importante | RF-017 |
| RF-021 | O sistema deve permitir ao atleta remover o próprio vínculo pela interface das equipes aprovadas, preservando o histórico persistido. | Sair de equipe | Importante | RF-017 |
| RF-022 | O sistema deve permitir ao treinador criar treino com data, tipo, descrição opcional e registros dos atletas aprovados, inicialmente sem notas no fluxo da interface. | Cadastrar treino | Essencial | RF-009 |
| RF-023 | O sistema deve permitir consultar lista e detalhes dos treinos autorizados, limitando atleta aos próprios registros em equipe aprovada. | Consultar histórico e detalhes de treinos | Essencial | RF-022 |
| RF-024 | O sistema deve permitir ao treinador atualizar presença individual do treino sem apagar automaticamente avaliações antigas. | Atualizar presença do atleta | Essencial | RF-022 |
| RF-025 | O sistema deve permitir ao treinador confirmar e salvar avaliações qualitativas, usando média aritmética nas novas avaliações de futsal e preservando regras históricas. | Registrar e revisar avaliação qualitativa | Essencial | RF-019, RF-022 |
| RF-026 | O sistema deve permitir registrar medidas inteiras não negativas ou não informadas, separadas das notas e coerentes com o perfil registrado. | Registrar medidas quantitativas | Essencial | RF-022 |
| RF-027 | O sistema deve permitir registrar estatísticas opcionais de goleiro de futsal e calcular indicadores somente com observações e denominadores válidos. | Registrar estatísticas do goleiro | Importante | RF-019, RF-022 |
| RF-028 | O sistema deve permitir ao proprietário excluir treino e seus registros dependentes após confirmação na interface. | Excluir treino | Importante | RF-022 |
| RF-029 | O sistema deve apresentar evolução e indicadores individuais com filtros disponíveis na página, preservando zero e distinguindo falta de dados de ausência. | Consultar evolução individual | Essencial | RF-023, RF-025 |
| RF-030 | O sistema deve apresentar indicadores e evolução coletiva, com visões geral, linha e goleiro no futsal e cobertura das medidas observadas. | Consultar indicadores e evolução da equipe | Importante | RF-023, RF-025 |
| RF-031 | O sistema deve apresentar ranking do histórico e do último treino, aplicando a elegibilidade por função do futsal e desempate determinístico. | Consultar rankings de médias | Importante | RF-030 |
| RF-032 | O sistema deve permitir ao treinador exportar CSV dos registros da equipe carregados no cliente com presença, notas, critérios, medidas e contexto histórico. | Exportar relatório CSV | Importante | RF-023 |

## Limitações e capacidades planejadas

Os 32 requisitos descrevem capacidades implementadas no código; isso não equivale à aprovação de todos os seus testes. RF-006 e RF-007 possuem diferença entre API e interface do atleta. RF-022 não inclui editar data/tipo/descrição de treino após criação. RF-032 corresponde somente a CSV; não existe exportação PDF ou XLSX nativa identificada.

IA, operação offline com sincronização e ampliação dos relatórios aparecem como possibilidades futuras nos slides. Não receberam RF no catálogo implementado. PWA instalável, recuperação de senha por e-mail, gestão de responsáveis, notificações e administração global não foram encontrados como fluxos operacionais atuais. O cadastro possui checkbox de aceite LGPD somente no cliente, sem exigência ou registro no backend. Algumas dessas capacidades constam como previsão na documentação antiga; não se trata de compromisso atual comprovado.

As dependências representam capacidades de acesso ou dados necessários, não execução obrigatória de todos os UC anteriores numa mesma sessão. RF-025 requer posição válida no futsal (RF-019), mas outras modalidades usam o contrato legado. Um vínculo previamente aprovado pode anteceder a sessão atual. RF-030 também apresenta presença sem notas; RF-025 é necessário especificamente para indicadores de avaliação. Arquivos, bibliotecas e infraestrutura não foram colocados na coluna de dependência funcional.
