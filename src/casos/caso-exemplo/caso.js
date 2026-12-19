export const casoExemplo = {
  schemaVersion: 1,
  id: 'caso-exemplo',
  titulo: 'Caso de exemplo',
  descricao: 'Pacote mínimo para validar a estrutura de casos e a execução automática de missões.',
  tabelas: [
    {
      nome: 'pessoa',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador único da pessoa.' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome completo ou primeiro nome.' },
        { nome: 'altura_cm', tipo: 'INTEGER', descricao: 'Altura em centímetros.' },
      ],
      linhas: [
        { id: 1, nome: 'Ada', altura_cm: 168 },
        { id: 2, nome: 'Bento', altura_cm: 182 },
        { id: 3, nome: 'Fábio', altura_cm: 185 },
      ],
      protegida: true,
    },
  ],
  capitulos: [
    {
      id: 'cap-1',
      titulo: 'Primeiros passos',
      apoio: 'lacunas',
      missoes: [
        {
          id: 'm1',
          enunciado: 'Liste o nome de todas as pessoas registradas.',
          tipoValidacao: 'consulta',
          sqlInicialExtra: '',
          blocos: {
            disponiveis: ['SELECT', 'nome', 'FROM', 'pessoa'],
            falsos: [],
          },
          dicas: [
            'Use SELECT para escolher a coluna e FROM para indicar a tabela.',
            'Selecione apenas a coluna nome da tabela pessoa.',
          ],
          solucao: 'SELECT nome FROM pessoa;',
          esperado: {
            colunas: ['nome'],
            linhas: [['Ada'], ['Bento'], ['Fábio']],
            ordenado: false,
          },
        },
        {
          id: 'm2',
          enunciado: 'Encontre o nome das pessoas com mais de 180 cm de altura em ordem alfabética.',
          tipoValidacao: 'consulta',
          sqlInicialExtra: '',
          blocos: {
            disponiveis: ['SELECT', 'nome', 'FROM', 'pessoa', 'WHERE', 'altura_cm > 180', 'ORDER BY nome'],
            falsos: ['altura_cm < 170'],
          },
          dicas: [
            'Filtre as linhas com WHERE antes de ordenar o resultado.',
            'Use altura_cm > 180 e ordene por nome.',
          ],
          solucao: 'SELECT nome FROM pessoa WHERE altura_cm > 180 ORDER BY nome;',
          esperado: {
            colunas: ['nome'],
            linhas: [['Bento'], ['Fábio']],
            ordenado: true,
          },
        },
      ],
    },
  ],
}
