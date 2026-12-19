const PISTAS_POR_MISSAO = {
  m1: { titulo: 'Lista da festa', texto: '8 pessoas estiveram no museu na noite do sumiço.' },
  m2: { titulo: 'Movimentação', texto: 'Vários registros de acesso incluem o Cofre durante a noite.' },
  m3: { titulo: 'Mais altos', texto: 'Bento, Davi e Fábio têm mais de 180 cm de altura.' },
  m4: { titulo: 'Entradas no Cofre', texto: 'Houve 4 entradas no Cofre, sendo 3 entre 21:00 e 21:59.' },
  m5: { titulo: 'Janela do crime', texto: 'Três pessoas (IDs 3, 6 e 8) entraram no Cofre entre 21:00 e 21:59.' },
  m6: { titulo: 'Itens suspeitos', texto: 'Lanternas e luvas foram compradas na lojinha do museu.' },
  m7: { titulo: 'Iniciais F e H', texto: 'Fábio e Heitor estão no radar da investigação.' },
  m8: { titulo: 'Altura acima de 175 cm', texto: 'Fábio (185 cm), Davi (184 cm), Bento (182 cm) e Clara (179 cm) passam de 175 cm.' },
  m9: { titulo: 'Caderno aberto', texto: 'Tabela suspeito criada para organizar as provas.' },
  m10: { titulo: 'Primeira anotação', texto: 'Clara entrou no caderno em análise.' },
  m11: { titulo: 'Status atualizado', texto: 'Heitor passou a constar como em investigação.' },
  m12: { titulo: 'Clara descartada', texto: 'Clara não comprou lanterna e saiu da lista de suspeitos.' },
  m13: { titulo: 'Total confirmado', texto: 'O elenco completo da festa tem exatamente 8 pessoas.' },
  m14: { titulo: 'Compras somadas', texto: 'A lojinha movimentou R$ 235 no total.' },
  m15: { titulo: 'Sala mais visitada', texto: 'O Cofre liderou os acessos com 4 entradas.' },
  m16: { titulo: 'Foco no Cofre', texto: 'Apenas o Cofre teve mais de 2 registros de acesso.' },
  m17: { titulo: 'Nomes no Cofre', texto: 'Ada (19:30), Fábio (21:15), Clara (21:25) e Heitor (21:40) estiveram no Cofre.' },
  m18: { titulo: 'Compraram lanterna', texto: 'Apenas Fábio e Heitor compraram lanterna na lojinha.' },
  m19: { titulo: 'Dois suspeitos finais', texto: 'Apenas Fábio e Heitor entraram no Cofre no horário e compraram lanterna.' },
  m20: { titulo: 'Caso encerrado!', texto: 'Com mais de 175 cm, apenas Fábio cumpre todas as provas. Culpado descoberto!' },
}

export function montarQuadroInvestigacao(caso, progresso) {
  const resolvidas = progresso?.missoesResolvidas || {}
  const nos = [
    {
      id: 'inicio',
      titulo: 'Ponto de partida',
      texto: 'O disquete dourado sumiu do cofre durante a festa no museu.',
      tipo: 'inicio',
    },
  ]
  const ligacoes = []
  let anteriorId = 'inicio'

  for (const capitulo of caso?.capitulos || []) {
    for (const missao of capitulo.missoes || []) {
      const concluida = Boolean(resolvidas[missao.id]?.estrelas > 0)
      if (!concluida) continue

      const pista = PISTAS_POR_MISSAO[missao.id] || {
        titulo: `Missão ${missao.id.toUpperCase()}`,
        texto: missao.enunciado,
      }

      nos.push({
        id: missao.id,
        titulo: `${missao.id.toUpperCase()} · ${pista.titulo}`,
        texto: pista.texto,
        tipo: missao.tipoValidacao === 'acusacao' ? 'desfecho' : 'pista',
      })
      ligacoes.push({ de: anteriorId, para: missao.id })
      anteriorId = missao.id
    }
  }

  return { nos, ligacoes }
}
