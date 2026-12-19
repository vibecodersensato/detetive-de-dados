export const GLOSSARIO_SQL = [
  { termo: 'SELECT', regex: /\bSELECT\b/i, resumo: 'Escolhe quais colunas você quer ver na resposta.' },
  { termo: 'FROM', regex: /\bFROM\b/i, resumo: 'Indica de qual tabela os dados serão lidos.' },
  { termo: 'WHERE', regex: /\bWHERE\b/i, resumo: 'Filtra as linhas para mostrar só as que atendem a uma condição.' },
  { termo: 'AND', regex: /\bAND\b/i, resumo: 'Exige que duas condições sejam verdadeiras ao mesmo tempo.' },
  { termo: 'OR', regex: /\bOR\b/i, resumo: 'Aceita linhas em que pelo menos uma das condições é verdadeira.' },
  { termo: 'BETWEEN', regex: /\bBETWEEN\b/i, resumo: 'Confere se um valor está dentro de um intervalo (incluindo as pontas).' },
  { termo: 'LIKE', regex: /\bLIKE\b/i, resumo: 'Procura um padrão de texto usando % como curinga.' },
  { termo: 'ORDER BY', regex: /\bORDER\s+BY\b/i, resumo: 'Ordena o resultado (ASC crescente, DESC decrescente).' },
  { termo: 'CREATE TABLE', regex: /\bCREATE\s+TABLE\b/i, resumo: 'Cria uma tabela nova no seu caderno de detetive.' },
  { termo: 'INSERT', regex: /\bINSERT\b/i, resumo: 'Adiciona uma nova linha dentro de uma tabela do caderno.' },
  { termo: 'UPDATE', regex: /\bUPDATE\b/i, resumo: 'Atualiza os valores de linhas existentes (use WHERE para não mudar tudo).' },
  { termo: 'DELETE', regex: /\bDELETE\b/i, resumo: 'Remove linhas de uma tabela (use WHERE para apagar só a linha desejada).' },
  { termo: 'COUNT', regex: /\bCOUNT\s*\(/i, resumo: 'Conta quantas linhas existem no resultado ou em cada grupo.' },
  { termo: 'SUM', regex: /\bSUM\s*\(/i, resumo: 'Soma os valores numéricos de uma coluna.' },
  { termo: 'GROUP BY', regex: /\bGROUP\s+BY\b/i, resumo: 'Agrupa linhas que têm o mesmo valor para fazer contagens ou somas.' },
  { termo: 'HAVING', regex: /\bHAVING\b/i, resumo: 'Filtra os grupos criados pelo GROUP BY.' },
  { termo: 'JOIN', regex: /\bJOIN\b/i, resumo: 'Liga duas tabelas usando uma coluna em comum (como pessoa_id = id).' },
]

export function detectarTermosNovos(textoSql, termosVistos = []) {
  const texto = String(textoSql || '')
  const vistos = new Set(Array.isArray(termosVistos) ? termosVistos : [])

  const todosDaMissao = GLOSSARIO_SQL.filter((item) => item.regex.test(texto)).map(({ termo, resumo }) => ({
    termo,
    resumo,
  }))

  const novos = todosDaMissao.filter((item) => !vistos.has(item.termo))

  return {
    novos,
    todosDaMissao,
  }
}
