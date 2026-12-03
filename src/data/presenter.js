export const stages = [0,0,0,4,0,0,0,0,0,0];
export const stageNames = [[],[],[],['Solicitação','Aprovação','Registro do treino','Avaliação','Histórico atualizado'],[],[],[],[],[],[]];
export const notes = [
 ['Apresentar Felipe Devequi e Arthur Sousa Santos e o tema do TCC.','Objetivo: organizar o acompanhamento esportivo, conectando treinador e atleta.'],
 ['Apresentar o problema como motivação do projeto. Não houve pesquisa de campo comprovada.','Registros dispersos dificultam consultar uma trajetória; evitar prometer melhora de desempenho medida.'],
 ['O treinador organiza equipes, treinos e avaliações; o atleta acompanha os próprios dados.'],
 ['Capturas do sistema local com dados fictícios; nenhuma ação é enviada ao backend.','Solicitação por código, aprovação do treinador, treino, avaliação e consulta do histórico.','Notas e medidas podem ser registradas ao revisar o treino. O histórico preserva os critérios da época.'],
 ['Percorrer as cinco funcionalidades pelo mesmo comando de avançar.','No futsal há perfis próprios de linha e goleiro. Novas avaliações usam média aritmética.','Relatórios disponíveis em CSV; imagem mostra a tela real de origem dos dados.'],
 ['Interface React; API Express; persistência Prisma/MySQL.','O fluxo conceitual é Interface → Processamento → Armazenamento.'],
 ['O JWT é enviado como Bearer; /auth/me restaura a sessão.','Treinadores gerenciam equipes próprias; atletas consultam os dados das equipes após aprovação.','A API limita equipes e registros conforme conta e perfil; esconder controles não protege uma rota.'],
 ['Funcionalidades são demonstradas em dados fictícios; não representam métricas empíricas de impacto.','A suíte contém testes de sessão, permissões, avaliações e exportação. Resultados de validação precisam ser reportados por execução.','O produto exige API e banco; a apresentação local usa fixtures e não opera em produção.'],
 ['PWA e assistente para relatórios são propostas futuras, sem prazo anunciado.','Offline não está disponível; exigiria sincronização e consistência.','IA apoiaria interpretação e manteria o treinador responsável pela decisão.'],
 ['Retomar a contribuição e abrir para perguntas.','O botão abre o WebKore em nova aba para uma demonstração ao vivo.']
];
