# Análise PESTEL do WebKore

Data de referência e consulta: 20/11/2026. Contexto: plataforma brasileira de acompanhamento esportivo com contas pessoais, vínculos de equipe, presença e avaliações. As oportunidades descritas são hipóteses; não foram encontradas entrevistas, pesquisa de mercado, orçamento contratado ou impacto ambiental medido. As fontes institucionais abaixo fundamentam somente os fatos externos a que estão vinculadas; a aplicação ao WebKore é análise do projeto.

## P — Político

A Lei Geral do Esporte institui estruturas nacionais e contempla formação e prática esportiva. Isso oferece contexto institucional para discutir ferramentas de organização em projetos educacionais e esportivos, sem demonstrar que o WebKore participe de programa público ou tenha direito a financiamento. Fonte: [Lei nº 14.597/2023, texto atualizado — Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/lei/2023/lei-14597-14-junho-2023-794299-normaatualizada-pl.html).

Oportunidade plausível: apresentar o fluxo de equipes, treinos e consulta individual a instituições de ensino ou projetos esportivos interessados em organizar registros. Risco: depender de uma parceria, aquisição pública ou incentivo ainda não formalizado. Não existe integração com sistemas governamentais, indicadores oficiais ou prestação de contas no código; eventual adoção institucional exigiria requisitos adicionais e decisão da instituição.

## E — Econômico

O repositório exige cliente web, processo Node/Express e MySQL com schema Prisma. Mesmo sem aquisição de licença das bibliotecas citadas, a operação envolve hospedagem, domínio/TLS quando aplicável, armazenamento, backup, monitoramento, suporte e atualizações. Isso é uma inferência de infraestrutura, não orçamento cotado. Não foram consultados preços de fornecedores e não há valor mensal confiável no material analisado.

Oportunidade: múltiplas equipes por conta e exportação CSV podem reduzir barreiras de experimentação para organizações que já trabalham com planilhas. Riscos: disponibilidade de pessoa mantenedora, custo de incidentes e necessidade de infraestrutura gerenciada. Recomenda-se estimar custo por ambiente e volume de registros antes de afirmar baixo custo ou sustentabilidade. Gratuidade de código não comprova viabilidade econômica; não há modelo de cobrança ou módulo financeiro implementado.

## S — Social

A proposta aproxima o registro feito pelo treinador da consulta pelo atleta. Código com aprovação e área individual são mecanismos concretos que podem apoiar acompanhamento esportivo. A existência de telefone/navegador compatível e o entendimento dos gráficos pelo público pretendido ainda precisam ser avaliados no contexto de uso; não foram obtidas estatísticas de acesso digital nem evidências de satisfação.

Oportunidade: testar clareza das notas por função e participação do atleta na consulta de sua trajetória. Riscos: resistência à entrada manual de dados, registros incompletos e interpretação do ranking como medida absoluta de valor pessoal. Recomenda-se avaliar linguagem, contexto de comparação, necessidades de acessibilidade e exposição das avaliações, especialmente em ambiente escolar. Não há evidência de que o sistema aumente desempenho, engajamento ou adesão. A referência a cliente real na viabilidade é uma declaração documental, não prova de implantação ou validação.

## T — Tecnológico

O cliente utiliza React 19/Vite 7/Recharts; a API, Express 4 e Prisma 6/MySQL. Os números são as linhas de versão do manifesto; versões resolvidas e instaladas são registradas no documento 07. A apresentação usa também Motion/Three.js e não constitui infraestrutura do produto. A modularidade permite revisar regras compartilhadas e reutilizar componentes; a expansão para nova modalidade ainda exige alterações no catálogo e avaliação das regras específicas.

Oportunidades: fortalecer testes isolados já existentes, padronizar contratos legados/novos e estudar sincronização offline como projeto próprio. Riscos: atualizações incompatíveis, novas vulnerabilidades, indisponibilidade de API/banco e diferenças de navegador. A ausência atual do entrypoint da API é limitação interna que torna esses riscos externos mais difíceis de gerir. Um registro histórico de `npm audit` sem alertas não garante ausência de vulnerabilidades futuras; não houve nova consulta ao registro npm nesta auditoria.

## E — Ecológico/Ambiental

A substituição de fichas impressas por registros digitais é uma possibilidade coerente com treinos, presença e CSV existentes. Não foi medida a quantidade de papel substituída nem o consumo elétrico da infraestrutura. Portanto, não se conclui redução líquida de emissões ou sustentabilidade ambiental comprovada.

Oportunidades: reduzir duplicação de registros e impressões desnecessárias e definir retenção de dados adequada. Riscos: armazenamento sem limite, backups redundantes sem política, descarte de equipamentos e consumo de energia. A apresentação possui modelos e renderização Three.js, mas esse custo gráfico pertence à apresentação; não deve ser atribuído à operação funcional do WebKore. Qualquer comparação ambiental precisaria considerar o processo anterior, dispositivos, servidores e período de uso.

## L — Legal

A LGPD define princípios, bases legais, direitos dos titulares e medidas de segurança. Nome, e-mail, nascimento e avaliações associados à identidade do atleta exigem análise de finalidade, necessidade e retenção. Nota esportiva não é automaticamente dado sensível de saúde; isso depende do conteúdo e do contexto de tratamento. Fonte: [LGPD, texto atualizado — Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html).

Para menores, a ANPD admite as bases legais aplicáveis dos arts. 7º ou 11 com prevalência do melhor interesse, avaliado no caso concreto. Não cabe concluir que consentimento seja a única base ou que a autorização do treinador resolva essa obrigação. Fonte: [ANPD — enunciado sobre dados de crianças e adolescentes](https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-divulga-enunciado-sobre-o-tratamento-de-dados-pessoais-de-criancas-e-adolescentes).

No projeto, autenticação, revogação e escopo são controles implementados, mas não comprovam conformidade integral. Não foram encontrados aviso de privacidade, registro de base legal, fluxo de responsáveis, política de retenção ou procedimento completo de atendimento ao titular. Excluir conta de atleta preserva TrainingRecord com athleteId escalar; o CSV pode conter nome ou id. Risco: considerar exclusão de User como eliminação integral. Oportunidade: definir governança e revisar esses fluxos antes de tratar dados reais de menores. Esta análise identifica lacunas técnicas; não certifica adequação jurídica.

## Síntese

A continuidade depende principalmente de infraestrutura online disponível, custo de manutenção conhecido, validação das tarefas com o público pretendido e governança dos dados identificáveis. O contexto esportivo educacional oferece espaço plausível para um piloto, mas não prova demanda nem financiamento. A prioridade externa mais sensível é o tratamento de dados de atletas; a prioridade operacional é assegurar ambiente e manutenção para que o fluxo equipe–treino–avaliação–consulta funcione de forma verificável.
