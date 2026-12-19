<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { criarClienteSql } from '../logic/sql-client.js'
import { criarCasoBancadaLivre, formatarSqlBasico } from '../logic/bancada-livre.js'
import TabelaResultado from './tabela-resultado.vue'

const props = defineProps({
  caso: { type: Object, required: true },
})

const gruposExemplos = [
  {
    categoria: 'Explorar',
    itens: [
      { rotulo: 'Ver pessoas', sql: 'SELECT * FROM pessoa;' },
      { rotulo: 'Ver acessos', sql: 'SELECT * FROM acesso;' },
      { rotulo: 'Ver compras', sql: 'SELECT * FROM compra;' },
    ],
  },
  {
    categoria: 'Filtrar',
    itens: [
      { rotulo: 'Entradas no Cofre', sql: "SELECT * FROM acesso WHERE sala = 'Cofre';" },
      { rotulo: 'Pessoas > 175 cm', sql: 'SELECT nome, altura_cm FROM pessoa WHERE altura_cm > 175 ORDER BY altura_cm DESC;' },
    ],
  },
  {
    categoria: 'Resumir',
    itens: [
      { rotulo: 'Contar pessoas', sql: 'SELECT COUNT(*) AS total FROM pessoa;' },
      { rotulo: 'Acessos por sala', sql: 'SELECT sala, COUNT(*) AS qtd FROM acesso GROUP BY sala ORDER BY qtd DESC;' },
    ],
  },
  {
    categoria: 'Cruzar',
    itens: [
      {
        rotulo: 'Pessoa + Cofre',
        sql: "SELECT p.nome, a.hora FROM pessoa p JOIN acesso a ON a.pessoa_id = p.id WHERE a.sala = 'Cofre' ORDER BY a.hora;",
      },
    ],
  },
]

const sql = ref('SELECT * FROM pessoa;')
const sqlExecutado = ref('')
const resultado = ref(null)
const erro = ref(null)
const aviso = ref(null)
const tempoMs = ref(null)
const carregando = ref(true)
const historico = ref([])

const totalCaracteres = computed(() => sql.value.length)
const temSaida = computed(() => Boolean(resultado.value || erro.value))

const cliente = criarClienteSql()

function agora() {
  if (typeof window !== 'undefined' && window.performance?.now) {
    return window.performance.now()
  }
  return Date.now()
}

function horarioCurto() {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function registrarHistorico(comando, ok, duracao) {
  const novo = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    sql: comando,
    ok,
    duracao,
    hora: horarioCurto(),
  }
  historico.value = [novo, ...historico.value.filter((item) => item.sql !== comando)].slice(0, 10)
}

function aplicarConsulta(comando) {
  sql.value = comando
}

function formatarEditor() {
  if (!sql.value.trim()) return
  sql.value = formatarSqlBasico(sql.value)
}

function limparEditor() {
  sql.value = ''
  erro.value = null
}

function limparHistorico() {
  historico.value = []
}

function aoTeclarEditor(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    executar()
  }
}

async function restaurarBancada() {
  carregando.value = true
  erro.value = null
  resultado.value = null
  tempoMs.value = null
  const copia = criarCasoBancadaLivre(props.caso)
  const resp = await cliente.carregarMissao(copia, null)
  carregando.value = false
  if (!resp.ok) {
    erro.value = { titulo: 'Erro ao iniciar bancada', mensagem: resp.mensagem, detalheOriginal: resp.detalheOriginal }
    return
  }
  aviso.value = 'Cópias das tabelas restauradas. Experimente qualquer comando sem afetar seu progresso!'
}

async function executar() {
  if (carregando.value || !sql.value.trim()) return
  erro.value = null
  resultado.value = null
  aviso.value = null
  const comando = sql.value.trim()
  const inicio = agora()
  const resp = await cliente.executar(comando)
  const duracao = Math.max(1, Math.round(agora() - inicio))
  tempoMs.value = duracao

  if (!resp.ok) {
    registrarHistorico(comando, false, duracao)
    erro.value = {
      titulo: resp.titulo || 'Não foi possível executar',
      mensagem: resp.mensagem,
      trechoProvavel: resp.trechoProvavel,
      detalheOriginal: resp.detalheOriginal,
    }
    return
  }

  sqlExecutado.value = comando
  resultado.value = resp.resultado
  registrarHistorico(comando, true, duracao)
  if (resp.resultado.colunas.length === 0) {
    aviso.value = `Comando executado na cópia da bancada livre em ${duracao} ms!`
  }
}

onMounted(restaurarBancada)
onUnmounted(() => cliente.encerrar())
</script>

<template>
  <section class="bancada-livre" aria-labelledby="titulo-bancada">
    <header class="bancada-topo">
      <div>
        <div class="bancada-topo__selos">
          <span class="selo selo--ambiente-seguro">Ambiente seguro</span>
          <span class="selo selo--neutro">Cópias temporárias</span>
        </div>
        <h2 id="titulo-bancada">Bancada livre</h2>
        <p class="subtitulo">
          Experimente consultas, filtros, agrupamentos e alterações à vontade — seu progresso nas missões nunca é afetado.
        </p>
      </div>
      <button type="button" class="botao botao--secundario botao-restaurar" @click="restaurarBancada">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        Restaurar tabelas
      </button>
    </header>

    <div v-if="aviso" class="aviso aviso--sucesso" role="status">{{ aviso }}</div>

    <div class="exemplos-grade" aria-label="Consultas rápidas por categoria">
      <div v-for="grupo in gruposExemplos" :key="grupo.categoria" class="exemplos-grupo">
        <span class="exemplos-grupo__titulo">{{ grupo.categoria }}</span>
        <div class="exemplos-grupo__chips">
          <button
            v-for="item in grupo.itens"
            :key="item.rotulo"
            type="button"
            class="exemplo-chip"
            @click="aplicarConsulta(item.sql)"
          >
            {{ item.rotulo }}
          </button>
        </div>
      </div>
    </div>

    <div class="editor-painel">
      <div class="editor-painel__barra">
        <span class="editor-painel__badge">SQLite</span>
        <span class="editor-painel__meta">{{ totalCaracteres }} caracteres · Ctrl+Enter para executar</span>
      </div>
      <textarea
        id="editor-bancada"
        v-model="sql"
        rows="5"
        class="editor-sql editor-sql--terminal"
        aria-label="Editor de comandos SQL"
        placeholder="Ex.: SELECT * FROM pessoa;"
        @keydown="aoTeclarEditor"
      />
    </div>

    <div class="acoes-missao">
      <button type="button" class="botao" :disabled="carregando" @click="executar">
        Executar na bancada
        <span class="atalho-botao" aria-hidden="true">Ctrl+↵</span>
      </button>
      <button type="button" class="botao botao--secundario" :disabled="!sql.trim()" @click="formatarEditor">
        Formatar SQL
      </button>
      <button type="button" class="botao botao--secundario" :disabled="!sql" @click="limparEditor">
        Limpar
      </button>
    </div>

    <div v-if="!temSaida" class="bancada-vazio">
      <strong>Pronto para experimentar!</strong>
      <p>Escolha um dos exemplos por categoria acima ou escreva sua própria consulta e pressione <code>Ctrl+Enter</code>.</p>
    </div>

    <TabelaResultado
      :resultado="resultado"
      :erro="erro"
      :sql-executado="sqlExecutado"
      :tempo-ms="tempoMs"
    />

    <div v-if="historico.length > 0" class="historico-bancada" aria-label="Histórico recente">
      <div class="historico-bancada__topo">
        <span class="historico-bancada__label">Histórico desta sessão ({{ historico.length }})</span>
        <button type="button" class="botao-mini" @click="limparHistorico">
          Limpar histórico
        </button>
      </div>
      <ul class="historico-lista">
        <li v-for="item in historico" :key="item.id">
          <button
            type="button"
            class="historico-linha"
            :class="item.ok ? 'historico-linha--ok' : 'historico-linha--erro'"
            :title="`Carregar: ${item.sql}`"
            @click="aplicarConsulta(item.sql)"
          >
            <span class="historico-status" aria-hidden="true">{{ item.ok ? '✓' : '✕' }}</span>
            <code class="historico-sql">{{ item.sql }}</code>
            <span class="historico-meta">{{ item.duracao }} ms · {{ item.hora }}</span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
