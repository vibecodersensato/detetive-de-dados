<p align="center">
  <img src="public/logo.png" width="140" alt="Logo do Detetive de Dados">
</p>

# Detetive de Dados

Um jogo educativo gratuito para aprender SQL na prática, sem precisar instalar nem configurar ferramentas. Conduzido por um caso investigativo (**O sumiço do disquete dourado**), você avança do apoio guiado com blocos até a escrita livre de consultas, com explicação de erros em português simples, dicas progressivas, quadro de pistas e prática sem risco de estragar os dados.

**Versão atual:** 1.2.0 · **[Jogar online (GitHub Pages)](https://vibecodersensato.github.io/detetive-de-dados/)**

<p align="center">
  <img src="urdume/imgs/tela-principal.jpg" width="820" alt="Tela principal do Detetive de Dados mostrando o novo cabeçalho em cartão de dossiê com selo Caso 01, placar de estrelas, seletor de tema, botão de briefing e reinício, abas Missões, Pistas e Bancada com ícone de cadeado, gavetas laterais, Diário do Detetive, palavras SQL novas, legenda de cores e blocos embaralhados">
</p>

## O que você pode fazer

- **Investigar um caso completo em 5 capítulos e 20 missões** liberadas em ordem, com **splash screen de briefing** ilustrada (reabrível no topo), diário/reflexão do detetive em cada missão e acusação final baseada em consulta SQL real.
- **Consultar tabelas e explicações** (`pessoa`, `acesso`, `compra`) e o caderno do detetive (`suspeito` e `pista`) na gaveta lateral retrátil **Tabelas**, com acordeões animados e destaque para chaves de ligação.
- **Montar comandos com blocos coloridos** embaralhados, com legenda de cores, animação de deslocamento ao clicar, cursor pontilhado ao arrastar entre blocos e suporte a teclado (`Ctrl+Enter` para executar).
- **Receber explicações claras de erro em português**, dicas diferenciadas (*Conceito* / *Pista direta*), estrelas animadas ao concluir e missões finalizadas preservadas em modo somente leitura.
- **Visualizar o efeito de `WHERE` e `JOIN`** e acompanhar o **Quadro de Pistas** em mural de cortiça com fios vermelhos sem spoilers.
- **Experimentar na Bancada Livre** (liberada com aviso animado ao concluir o Capítulo 1), com exemplos por categoria, editor técnico SQLite, **Formatar SQL**, tempo de execução em `ms` e histórico da sessão.
- **Salvar tudo localmente no navegador** (incluindo soluções aprovadas e tema **Auto / Claro / Escuro**), com opção de recomeçar do zero via confirmação.

## Para quem é

- **Iniciantes que nunca viram SQL:** entendem o que é uma tabela e aprendem a consultá-la no próprio ritmo, no computador ou no celular, sem travar em instalação nem em erros em inglês.
- **Quem já viu a teoria e quer praticar:** experimenta comandos à vontade em um espaço pronto, sem precisar criar tabelas ou inventar dados antes.
- **Autores de casos novos:** podem criar e validar novas histórias em pacotes separados, sem alterar as regras do jogo.

## Tecnologias

- **Interface e build:** Vue.js (Composition API) com Vite e JavaScript
- **Banco de dados no navegador:** SQLite em WebAssembly (`sql.js`), executado em Web Worker
- **Testes e qualidade:** Vitest e ESLint
- **Publicação:** GitHub Actions e GitHub Pages (custo zero, sem servidor próprio)

## Como rodar localmente

```bash
npm install
npm run dev
```

Outros comandos úteis:

```bash
npm run test:unit   # roda os testes automatizados (inclui todas as 20 missões do Caso 1)
npm run lint        # verifica padrões de código
npm run build       # gera a versão otimizada em dist/
npm run preview     # testa localmente o build de produção
```

## Estrutura do projeto

```text
.github/workflows/deploy.yml   # publicação automática no GitHub Pages
public/                        # logo e fontes locais (woff2)
src/
  App.vue                      # interface principal (Missões, Quadro de Pistas e Bancada Livre)
  main.js                      # ponto de entrada
  style.css                    # estilos com temas claro/escuro e movimento reduzido
  casos/                       # pacotes de casos separados das regras do jogo
    disquete-dourado/          # Caso 1 completo (5 capítulos e 20 missões)
    caso-exemplo/              # pacote mínimo de referência
  components/                  # blocos SQL, tabelas, resultado, bancada, visualização e quadro
  logic/                       # motor SQLite, proteção, timeout, avaliação, dicas, estrelas e glossário
tests/                         # testes unitários e validação automática das missões
```

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
