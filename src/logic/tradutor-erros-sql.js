const REGRAS_ERRO = [
  {
    padrao: /no such table:\s*([^\s;]+)/i,
    traduzir: (match) => ({
      titulo: 'Tabela não encontrada',
      explicacao: `A tabela "${match[1]}" não existe neste caso. Confira a lista de tabelas e a grafia do nome.`,
      trechoProvavel: match[1],
    }),
  },
  {
    padrao: /no such column:\s*([^\s;]+)/i,
    traduzir: (match) => ({
      titulo: 'Coluna não encontrada',
      explicacao: `A coluna "${match[1]}" não existe na tabela usada. Verifique o nome exato da coluna.`,
      trechoProvavel: match[1],
    }),
  },
  {
    padrao: /near "([^"]+)":\s*syntax error/i,
    traduzir: (match) => ({
      titulo: 'Erro de escrita no comando',
      explicacao: `Algo parece fora do lugar perto de "${match[1]}". Revise a ordem das palavras, vírgulas, parênteses e aspas.`,
      trechoProvavel: match[1],
    }),
  },
  {
    padrao: /incomplete input/i,
    traduzir: () => ({
      titulo: 'Comando incompleto',
      explicacao: 'O comando terminou antes do esperado. Confira se fechou aspas, parênteses ou completou a cláusula.',
      trechoProvavel: null,
    }),
  },
  {
    padrao: /ambiguous column name:\s*([^\s;]+)/i,
    traduzir: (match) => ({
      titulo: 'Coluna ambígua',
      explicacao: `A coluna "${match[1]}" existe em mais de uma tabela. Indique de qual tabela ela vem (ex.: tabela.${match[1]}).`,
      trechoProvavel: match[1],
    }),
  },
  {
    padrao: /misuse of aggregate:\s*([^\s;]+)/i,
    traduzir: (match) => ({
      titulo: 'Uso incorreto de função de resumo',
      explicacao: `A função "${match[1]}" foi usada em um lugar onde o SQL não permite. Para filtrar grupos, use HAVING em vez de WHERE.`,
      trechoProvavel: match[1],
    }),
  },
  {
    padrao: /UNIQUE constraint failed:\s*([^\s;]+)/i,
    traduzir: (match) => ({
      titulo: 'Valor repetido não permitido',
      explicacao: `Já existe um registro com o mesmo valor em "${match[1]}". Use um valor diferente.`,
      trechoProvavel: match[1],
    }),
  },
]

export function traduzirErroSql(mensagemOriginal) {
  const detalhe = String(mensagemOriginal || '').trim()

  for (const regra of REGRAS_ERRO) {
    const match = detalhe.match(regra.padrao)
    if (match) {
      return {
        ...regra.traduzir(match),
        detalheOriginal: detalhe,
      }
    }
  }

  return {
    titulo: 'Não foi possível executar o comando',
    explicacao: 'Revise as palavras do SQL, os nomes das tabelas/colunas, vírgulas e aspas, e tente novamente.',
    trechoProvavel: null,
    detalheOriginal: detalhe,
  }
}
