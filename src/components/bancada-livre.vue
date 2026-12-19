<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { criarClienteSql } from '../logic/sql-client.js'
import { criarCasoBancadaLivre } from '../logic/bancada-livre.js'
import TabelaResultado from './tabela-resultado.vue'

const props = defineProps({
  caso: { type: Object, required: true },
})

const sql = ref('SELECT * FROM pessoa;')
const resultado = ref(null)
const erro = ref(null)
const aviso = ref(null)
const carregando = ref(true)

const cliente = criarClienteSql()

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
  erro.value = null
  resultado.value = null
  aviso.value = null
  const resp = await cliente.executar(sql.value)
  if (!resp.ok) {
    erro.value = {
      titulo: resp.titulo || 'Não foi possível executar',
      mensagem: resp.mensagem,
      trechoProvavel: resp.trechoProvavel,
      detalheOriginal: resp.detalheOriginal,
    }
    return
  }
  resultado.value = resp.resultado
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

    <div class="editor-sql-bloco">
      <label for="editor-bancada">Escreva qualquer comando SQL:</label>
      <textarea
        id="editor-bancada"
        v-model="sql"
        rows="4"
        class="editor-sql"
        placeholder="Ex.: SELECT * FROM pessoa;"
      />
    </div>

    <div class="acoes-missao">
      <button type="button" class="botao" :disabled="carregando" @click="executar">
        Executar na bancada
      </button>
    </div>

    <TabelaResultado :resultado="resultado" :erro="erro" />
  </section>
</template>
