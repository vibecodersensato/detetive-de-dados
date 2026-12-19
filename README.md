# Detetive de Dados

Um jogo educativo gratuito para aprender SQL na prática, sem precisar instalar nem configurar ferramentas. Conduzido por um caso investigativo, você avança do apoio guiado com blocos até a escrita livre de consultas, com explicação de erros em português simples e prática sem risco de estragar os dados.

## Para quem é

- **Iniciantes que nunca viram SQL:** entendem o que é uma tabela e aprendem a consultá-la no próprio ritmo, no computador ou no celular, sem travar em instalação nem em erros em inglês.
- **Quem já viu a teoria e quer praticar:** experimenta comandos à vontade em um espaço pronto, sem precisar criar tabelas ou inventar dados antes.
- **Autores de casos novos:** podem criar e validar novas histórias em pacotes separados, sem alterar as regras do jogo.

## Tecnologias

- **Interface e build:** Vue.js (Composition API) com Vite e JavaScript
- **Banco de dados no navegador:** SQLite em WebAssembly (`sql.js`), executado em Web Worker
- **Navegação:** Vue Router em modo hash (`#`)
- **Testes e qualidade:** Vitest e ESLint
- **Publicação:** GitHub Actions e GitHub Pages (custo zero, sem servidor próprio)

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
