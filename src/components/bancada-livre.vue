<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { criarClienteSql } from '../logic/sql-client.js'
import { criarCasoBancadaLivre } from '../logic/bancada-livre.js'
import TabelaResultado from './tabela-resultado.vue'

const props = defineProps({
  caso: { type: Object, required: true },
})

const consultasRapidas = [
  { rotulo: 'Ver pessoas', sql: 'SELECT * FROM pessoa;' },
  { rotulo: 'Ver acessos', sql: 'SELECT * FROM acesso;' },
  { rotulo: 'Ver compras', sql: 'SELECT * FROM compra;' },
  { rotulo: 'Contar pessoas', sql: 'SELECT COUNT(*) AS total FROM pessoa;' },
]

const sql = ref('SELECT * FROM pessoa;')
const sqlExecutado = ref('')
const resultado = ref(null)
const erro = ref(null)
const aviso = ref(null)
const carregando = ref(true)
const historico = ref([])

const cliente = criarClienteSql()

function aplicarConsulta(comando) {
  sql.value = comando
}

function limparEditor() {
  sql.value = ''
  erro.value = null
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
  const resp = await cliente.executar(comando)
  if (!resp.ok) {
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
  historico.value = [comando, ...historico.value.filter((c) => c !== comando)].slice(0, 8)
  if (resp.resultado.colunas.length === 0) {
    aviso.value = 'Comando executado na cópia da bancada livre!'
  }
}

onMounted(restaurarBancada)
onUnmounted(() => cliente.encerrar())
</script>

<template>
  <section class="bancada-livre" aria-labelledby="titulo-bancada">
    <header class="bancada-topo">
      <div>
        <h2 id="titulo-bancada">Bancada livre</h2>
        <p class="subtitulo">
          Aqui as tabelas são cópias desprotegidas: você pode alterar, criar ou apagar tudo sem perder seu progresso nas missões.
        </p>
      </div>
      <button type="button" class="botao botao--secundario" @click="restaurarBancada">
        Restaurar tabelas
      </button>
    </header>

    <div v-if="aviso" class="aviso aviso--sucesso" role="status">{{ aviso }}</div>

    <div class="consultas-rapidas" aria-label="Consultas rápidas de exemplo">
      <span class="consultas-rapidas__label">Exemplos rápidos:</span>
      <button
        v-for="item in consultasRapidas"
        :key="item.rotulo"
        type="button"
        class="botao-mini"
        @click="aplicarConsulta(item.sql)"
      >
        {{ item.rotulo }}
      </button>
    </div>

    <div class="editor-sql-bloco">
      <label for="editor-bancada">Escreva qualquer comando SQL <span class="atalho-dica">(Ctrl+Enter para executar)</span>:</label>
      <textarea
        id="editor-bancada"
        v-model="sql"
        rows="4"
        class="editor-sql"
        placeholder="Ex.: SELECT * FROM pessoa;"
        @keydown="aoTeclarEditor"
      />
    </div>

    <div class="acoes-missao">
      <button type="button" class="botao" :disabled="carregando" @click="executar">
        Executar na bancada
      </button>
      <button type="button" class="botao botao--secundario" :disabled="!sql" @click="limparEditor">
        Limpar
      </button>
    </div>

    <div v-if="historico.length > 0" class="historico-bancada" aria-label="Histórico recente">
      <span class="historico-bancada__label">Últimos comandos:</span>
      <div class="historico-bancada__lista">
        <button
          v-for="cmd in historico"
          :key="cmd"
          type="button"
          class="historico-chip"
          :title="`Usar: ${cmd}`"
          @click="aplicarConsulta(cmd)"
        >
          {{ cmd }}
        </button>
      </div>
    </div>

    <TabelaResultado :resultado="resultado" :erro="erro" :sql-executado="sqlExecutado" />
  </section>
</template>
