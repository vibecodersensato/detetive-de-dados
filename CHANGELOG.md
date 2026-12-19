# Changelog

Todas as mudanças relevantes deste projeto são registradas neste arquivo.

## [1.0.0] - 2026-12-19

### Adicionado
- Motor SQLite real no navegador (`sql.js` em Web Worker) com carregamento local sob demanda, limite de 200 linhas com aviso do total exato e interrupção automática após 5 segundos.
- Proteção das tabelas do caso contra alterações acidentais e restauração automática em comandos `DROP` ou troca de missão.
- Salvamento local no navegador com prefixo isolado, aviso quando o armazenamento está bloqueado e opção de recomeçar do zero.
- Validador automático de pacotes de casos separados das regras do jogo.
- Avaliação de respostas SQL pelo resultado (aceitando consultas equivalentes), tradutor de erros em português simples, até 2 dicas progressivas por missão e pontuação de 1 a 3 estrelas (máximo de 60).
- Caso 1 completo (**O sumiço do disquete dourado**): 5 capítulos, 20 missões validadas automaticamente, caderno do detetive (`suspeito` e `pista`) e acusação final com culpado único.
- Interface jogável completa com blocos coloridos (clique, toque, arraste e teclado), apoio gradual por capítulo, explicação de palavras SQL novas na primeira aparição, temas claro/escuro e preferência de movimento reduzido.
- Bancada Livre liberada após concluir o Capítulo 1 para experimentar qualquer comando em cópias desprotegidas.
- Visualização didática de linhas mantidas/descartadas no `WHERE` e vínculos do `JOIN`, e aba **Quadro de Pistas** sem spoilers.
- Workflow de publicação automática no GitHub Pages com testes e lint obrigatórios.

## [0.1.0] - 2026-12-19

Início do projeto.
