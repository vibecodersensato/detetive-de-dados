<script setup>
defineProps({
  quadro: {
    type: Object,
    default: () => ({ nos: [], ligacoes: [] }),
  },
})
</script>

<template>
  <section class="quadro-pistas" aria-labelledby="titulo-quadro">
    <header class="quadro-topo">
      <h2 id="titulo-quadro">Quadro de investigação</h2>
      <p class="subtitulo">
        Cada missão resolvida revela uma nova pista ligada às anteriores — sem spoilers do que ainda falta descobrir.
      </p>
    </header>

    <ol class="mural-nos">
      <li
        v-for="(no, idx) in quadro.nos"
        :key="no.id"
        class="mural-item"
      >
        <article class="ficha-pista" :class="`ficha-pista--${no.tipo}`">
          <span class="alfinete" aria-hidden="true">●</span>
          <h3>{{ no.titulo }}</h3>
          <p>{{ no.texto }}</p>
        </article>
        <div
          v-if="idx < quadro.nos.length - 1"
          class="fio-ligacao"
          aria-hidden="true"
        >
          ↓ ligado a
        </div>
      </li>
    </ol>
  </section>
</template>
