<script setup>
defineProps({
  resultado: { type: Object, default: null },
  feedback: { type: Object, default: null },
  erro: { type: Object, default: null },
})
</script>

<template>
  <section class="painel-resultado" aria-label="Resultado da execução SQL" aria-live="polite">
    <div v-if="erro" class="aviso aviso--erro" role="alert">
      <strong v-if="erro.titulo">{{ erro.titulo }}</strong>
      <p>{{ erro.mensagem }}</p>
      <p v-if="erro.trechoProvavel" class="erro-trecho">
        Trecho provável: <code>{{ erro.trechoProvavel }}</code>
      </p>
      <details v-if="erro.detalheOriginal" class="erro-original">
        <summary>Ver mensagem original do motor SQL</summary>
        <code>{{ erro.detalheOriginal }}</code>
      </details>
    </div>

    <div
      v-if="feedback"
      class="aviso"
      :class="feedback.correta ? 'aviso--sucesso' : 'aviso--alerta'"
      role="status"
    >
      <strong>{{ feedback.correta ? 'Missão concluída!' : 'Quase lá' }}</strong>
      <p>{{ feedback.mensagem }}</p>
      <div v-if="feedback.detalhe?.extras?.length" class="diff-bloco">
        <span>Exemplos a mais:</span>
        <code>{{ feedback.detalhe.extras.map((l) => l.join(', ')).join(' | ') }}</code>
      </div>
      <div v-if="feedback.detalhe?.faltando?.length" class="diff-bloco">
        <span>Exemplos faltando:</span>
        <code>{{ feedback.detalhe.faltando.map((l) => l.join(', ')).join(' | ') }}</code>
      </div>
    </div>

    <div v-if="resultado && resultado.colunas?.length" class="resultado-tabela-wrap">
      <p v-if="resultado.aviso" class="aviso-limite">{{ resultado.aviso }}</p>
      <table class="tabela-resultado">
        <thead>
          <tr>
            <th v-for="col in resultado.colunas" :key="col">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(linha, rIdx) in resultado.linhas" :key="rIdx">
            <td v-for="(celula, cIdx) in linha" :key="cIdx">{{ celula }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
