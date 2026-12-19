# Changelog

Todas as mudanças relevantes deste projeto são registradas neste arquivo.

## [1.2.0] - 2026-12-19

### Adicionado
- **Splash screen de briefing do caso** em estilo dossiê, com ilustração personalizada do detetive e do disquete dourado, resumo da história, 3 passos de como investigar com SQL e botão **Iniciar investigação**. Aparece na primeira visita e ao reiniciar o jogo, sem fechar sozinha, com fechamento por botão, tecla `Esc` ou clique fora.
- **Ícone discreto de briefing** no cabeçalho para reabrir o dossiê inicial a qualquer momento sem alterar o progresso.
- **Rodapé institucional** creditando o autor (**Gustavo Guanabara**) e o uso do **Urdume**.

### Alterado
- Cabeçalho principal redesenhado em cartão de dossiê com selo **Caso 01**, placar de estrelas dourado e controles agrupados (com layout adaptado para telas menores).
- Splash screen responsiva em 2 colunas no desktop (mantendo a imagem `16:9` inteira sem barra de rolagem), compacta com botão fixo no celular e sobreposta acima das gavetas laterais com fundo escurecido e bloqueado (`inert`).
- Abas principais (**Missões**, **Pistas**, **Bancada**) sempre em uma única linha; em telas muito pequenas exibem apenas ícones e selos numéricos.
- Na aba **Bancada**, o selo de texto `"bloqueada"` foi substituído por um ícone circular de cadeado.

## [1.1.1] - 2026-12-19

### Alterado
- Rótulos das três abas principais encurtados para **Missões**, **Pistas** e **Bancada** para melhor aproveitamento de espaço.
- Print da tela principal atualizado no README com o novo visual da interface.

## [1.1.0] - 2026-12-19

### Adicionado
- Persistência local da última solução aprovada em cada missão concluída, restaurada ao voltar para a missão ou recarregar a página.
- Embaralhamento inicial estável dos blocos SQL (válidos e falsos) ao abrir cada missão, evitando a ordem exata da resposta.
- Animação de deslocamento dos blocos ao adicionar ou remover por clique/toque e cursor retangular pontilhado indicando o ponto exato de inserção ao arrastar entre blocos.
- Gavetas laterais animadas com abas físicas acopladas (**Missões** com ícone de pasta/lupa à esquerda e **Tabelas** à direita), disponíveis em todas as abas e voltando automaticamente para **Missões do Caso** ao escolher uma missão.
- Diário do detetive com reflexões narrativas abaixo do título de cada uma das 20 missões do Caso 1 e objetivo em destaque.
- Comemoração visual ao concluir missão (confetes leves, estrelas animadas, pulso **`+1 pista!`** no Quadro de Pistas e entrada animada do botão **Próxima Missão**) e aviso animado de desbloqueio da **Bancada Livre**.
- Atalho `Ctrl+Enter` / `Cmd+Enter` para executar comandos nas missões e na Bancada Livre, legenda de cores dos blocos SQL, botão **Copiar SQL**, contador de linhas retornadas e dicas diferenciadas (**Conceito** / **Pista direta**).
- Seletor de tema visual na barra superior (**Auto**, **Claro** e **Escuro**) salvo localmente no navegador.
- Botão **Formatar SQL**, exemplos organizados por categoria (*Explorar*, *Filtrar*, *Resumir*, *Cruzar*), medidor de tempo em `ms`, editor técnico com visual SQLite, estado inicial convidativo e histórico rico com status/horário na **Bancada Livre**.

### Alterado
- Missões concluídas passam a ficar em modo somente leitura (exibindo solução e resultado) até que a pessoa recomece o jogo.
- Botão manual de movimento reduzido removido do cabeçalho; a preferência `prefers-reduced-motion` do aparelho continua sendo respeitada automaticamente.
- Botão **Recomeçar** substituído por ícone compacto que abre um diálogo próprio de confirmação antes de apagar o progresso.
- Abas principais redesenhadas em estilo pasta de arquivo com ícones e badges; **Quadro de Pistas** transformado em mural de cortiça com fichas em caminho ligadas por fios vermelhos em SVG.
- Gaveta **Tabelas** reorganizada em **Provas do caso** e **Seu caderno** com acordeões animados que iniciam retraídos, destaque para chaves (`id` e `*_id`) e selos de tipo (`INT`/`TEXT`).
- Estilo visual unificado em todas as tabelas de dados com cantos arredondados, linhas zebradas e destaque suave da linha sob o cursor do mouse.

### Corrigido
- Contraste e legibilidade do botão **Próxima Missão** e de avisos no tema escuro.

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
