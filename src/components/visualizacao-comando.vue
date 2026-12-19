<script setup>
defineProps({
  visualizacao: { type: Object, default: null },
})
</script>

<template>
  <section
    v-if="visualizacao && (visualizacao.temWhere || visualizacao.temJoin)"
    class="viz-comando"
    aria-label="Visualização didática do comando SQL"
  >
    <details open>
      <summary class="viz-titulo">Como o comando trabalhou nos dados</summary>

      <div v-if="visualizacao.temWhere && visualizacao.whereLinhas.length > 0" class="viz-bloco">
        <h3>Filtro WHERE em <code>{{ visualizacao.tabelaPrincipal }}</code></h3>
        <ul class="viz-lista-where">
          <li
            v-for="(linha, idx) in visualizacao.whereLinhas"
            :key="idx"
            class="viz-linha"
            :class="linha.mantida ? 'viz-linha--mantida' : 'viz-linha--fora'"
          >
            <span class="viz-icone" aria-hidden="true">{{ linha.mantida ? '✓' : '—' }}</span>
            <span class="viz-rotulo">{{ linha.rotulo }}</span>
            <span class="viz-status">{{ linha.mantida ? 'mantida' : 'ficou de fora' }}</span>
          </li>
        </ul>
      </div>

      <div v-if="visualizacao.temJoin && visualizacao.joinFios.length > 0" class="viz-bloco">
        <h3>Fios do JOIN entre tabelas</h3>
        <ul class="viz-lista-join">
          <li v-for="(fio, idx) in visualizacao.joinFios" :key="idx" class="viz-fio">
            <span class="viz-no">{{ fio.origemTabela }}: {{ fio.origemRotulo }}</span>
            <span class="viz-seta" aria-hidden="true">━━►</span>
            <span class="viz-no">{{ fio.destinoTabela }}: {{ fio.destinoRotulo }}</span>
            <span class="viz-chave">({{ fio.chave }})</span>
          </li>
        </ul>
      </div>
    </details>
  </section>
</template>
