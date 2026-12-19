<script setup>
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true,
  },
  tituloCaso: {
    type: String,
    default: 'O sumiço do disquete dourado',
  },
  resumoCaso: {
    type: String,
    default:
      'Durante a madrugada, um disquete dourado desapareceu do cofre da exposição. Os registros de pessoas, acessos e compras foram preservados — cabe a você interrogar esses dados com SQL para descobrir quem levou a relíquia.',
  },
  imagemSrc: {
    type: String,
    default: () => `${import.meta.env.BASE_URL}images/splash-detetive-disquete.jpg`,
  },
})

const emit = defineEmits(['fechar'])

const botaoIniciar = ref(null)

watch(
  () => props.aberto,
  async (visivel) => {
    if (visivel) {
      await nextTick()
      botaoIniciar.value?.focus()
    }
  },
)

function fechar() {
  emit('fechar')
}
</script>

<template>
  <Transition name="splash-fade">
    <div
      v-if="aberto"
      class="splash-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-titulo"
      @click.self="fechar"
    >
      <article class="splash-dossie">
        <div class="splash-hero">
          <img
            :src="imagemSrc"
            alt="Ilustração de um detetive de sobretudo e chapéu fedora examinando um disquete dourado com lupa em uma mesa iluminada, com pasta bordô e mural de cortiça ao fundo"
            class="splash-hero__img"
          />
          <span class="splash-carimbo" aria-hidden="true">Dossiê · Caso 01</span>
          <button
            type="button"
            class="splash-fechar"
            aria-label="Fechar briefing"
            title="Fechar (Esc)"
            @click="fechar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="splash-corpo">
          <header class="splash-cabecalho">
            <p class="splash-eyebrow">Briefing da investigação</p>
            <h2 id="splash-titulo" class="splash-titulo">{{ tituloCaso }}</h2>
          </header>

          <p class="splash-historia">
            {{ resumoCaso }}
          </p>

          <div class="splash-passos" aria-label="Como desvendar o caso">
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">1</span>
              <div>
                <h3>Consulte as provas</h3>
                <p>Abra a gaveta <strong>Tabelas</strong> para conhecer as colunas e amostras de <code>pessoa</code>, <code>acesso</code> e <code>compra</code>.</p>
              </div>
            </div>
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">2</span>
              <div>
                <h3>Investigue com SQL</h3>
                <p>Comece montando <strong>blocos coloridos</strong> e avance no seu ritmo até escrever consultas completas e usar o seu caderno.</p>
              </div>
            </div>
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">3</span>
              <div>
                <h3>Prove quem é o culpado</h3>
                <p>Ligue as pistas no mural e, no final, execute a consulta que identifica <strong>apenas o verdadeiro responsável</strong>.</p>
              </div>
            </div>
          </div>

          <footer class="splash-rodape">
            <p class="splash-nota">
              5 capítulos · 20 missões · errar nunca apaga o seu progresso. Feche quando estiver pronto.
            </p>
            <button
              ref="botaoIniciar"
              type="button"
              class="botao botao--primario splash-cta"
              @click="fechar"
            >
              Iniciar investigação
            </button>
          </footer>
        </div>
      </article>
    </div>
  </Transition>
</template>

<style scoped>
.splash-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(0.65rem, 2.2vw, 1.5rem);
  background: rgba(24, 16, 10, 0.74);
  backdrop-filter: blur(4px);
  overflow-y: auto;
}

.splash-dossie {
  width: min(740px, 100%);
  max-height: calc(100dvh - 1.5rem);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--cor-papel);
  color: var(--cor-texto);
  border: 2px solid var(--cor-borda);
  border-radius: 16px;
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.45);
}

.splash-hero {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  flex-shrink: 0;
  overflow: hidden;
  border-bottom: 3px solid var(--cor-destaque);
  background: #241911;
}

.splash-hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.splash-carimbo {
  position: absolute;
  top: clamp(0.55rem, 1.6vw, 0.9rem);
  left: clamp(0.6rem, 1.8vw, 1rem);
  padding: 0.22rem 0.6rem;
  border: 2px solid #f5c97a;
  border-radius: 4px;
  background: rgba(147, 0, 11, 0.92);
  color: #fff8f2;
  font-family: 'Special Elite', serif;
  font-size: clamp(0.68rem, 1.5vw, 0.8rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transform: rotate(-2deg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
}

.splash-fechar {
  position: absolute;
  top: clamp(0.55rem, 1.6vw, 0.85rem);
  right: clamp(0.6rem, 1.8vw, 0.9rem);
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 248, 242, 0.65);
  background: rgba(24, 16, 10, 0.72);
  color: #fff8f2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease;
}

.splash-fechar svg {
  width: 18px;
  height: 18px;
}

.splash-fechar:hover {
  background: rgba(147, 0, 11, 0.92);
  border-color: #fff8f2;
  transform: scale(1.06);
}

.splash-fechar:focus-visible {
  outline: 3px solid #f5c97a;
  outline-offset: 2px;
}

.splash-corpo {
  padding: clamp(0.95rem, 2.2vw, 1.25rem) clamp(1rem, 2.6vw, 1.35rem) clamp(1rem, 2.4vw, 1.3rem);
  display: flex;
  flex-direction: column;
  gap: clamp(0.75rem, 1.8vw, 1rem);
}

.splash-cabecalho {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.splash-eyebrow {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--cor-destaque);
}

.splash-titulo {
  margin: 0;
  font-family: 'Special Elite', serif;
  font-size: clamp(1.32rem, 3vw, 1.85rem);
  line-height: 1.18;
  color: var(--cor-texto);
}

.splash-historia {
  margin: 0;
  padding: 0.78rem 0.95rem;
  background: var(--cor-papel-alt);
  border-left: 4px solid var(--cor-destaque);
  border-radius: 0 10px 10px 0;
  font-size: clamp(0.94rem, 1.8vw, 1rem);
  line-height: 1.5;
  color: var(--cor-texto);
}

.splash-passos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.splash-passo {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  padding: 0.72rem 0.8rem;
  border: 1.5px solid var(--cor-borda);
  border-radius: 12px;
  background: var(--cor-papel-alt);
}

.splash-passo__num {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: var(--cor-destaque);
  color: #fff8f2;
  font-family: 'Special Elite', serif;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 0.08rem;
}

.splash-passo h3 {
  margin: 0 0 0.2rem;
  font-size: 0.93rem;
  color: var(--cor-texto);
}

.splash-passo p {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.38;
  color: var(--cor-texto-suave);
}

.splash-passo code {
  font-family: 'Spline Sans Mono', monospace;
  font-size: 0.8rem;
  background: var(--cor-papel);
  padding: 0.04rem 0.28rem;
  border-radius: 4px;
  border: 1px solid var(--cor-borda);
  color: var(--cor-texto);
}

.splash-rodape {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  padding-top: 0.65rem;
  border-top: 1.5px dashed var(--cor-borda);
}

.splash-nota {
  margin: 0;
  font-size: 0.86rem;
  color: var(--cor-texto-suave);
  flex: 1 1 240px;
}

.splash-cta {
  padding: 0.65rem 1.3rem;
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.splash-fade-enter-active,
.splash-fade-leave-active {
  transition: opacity 220ms ease;
}

.splash-fade-enter-active .splash-dossie,
.splash-fade-leave-active .splash-dossie {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
}

.splash-fade-enter-from,
.splash-fade-leave-to {
  opacity: 0;
}

.splash-fade-enter-from .splash-dossie,
.splash-fade-leave-to .splash-dossie {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

/* Telas largas mas baixas (notebooks compactos): reduz largura do dossiê para manter a imagem 16:9 inteira sem corte */
@media (min-width: 721px) and (max-height: 780px) {
  .splash-dossie {
    width: min(620px, 100%);
  }

  .splash-corpo {
    padding: 0.85rem 1.15rem 1rem;
    gap: 0.68rem;
  }

  .splash-historia {
    padding: 0.62rem 0.85rem;
    font-size: 0.92rem;
  }

  .splash-passo {
    padding: 0.58rem 0.68rem;
  }
}

/* Tablets em retrato e celulares */
@media (max-width: 720px) {
  .splash-backdrop {
    align-items: flex-start;
  }

  .splash-dossie {
    max-height: calc(100dvh - 1.3rem);
    border-radius: 14px;
  }

  .splash-passos {
    grid-template-columns: 1fr;
    gap: 0.55rem;
  }

  .splash-rodape {
    flex-direction: column;
    align-items: stretch;
    gap: 0.7rem;
  }

  .splash-nota {
    text-align: center;
    flex: none;
  }

  .splash-cta {
    width: 100%;
  }
}

/* Celulares bem estreitos */
@media (max-width: 400px) {
  .splash-fechar {
    width: 32px;
    height: 32px;
  }

  .splash-fechar svg {
    width: 16px;
    height: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .splash-fade-enter-active,
  .splash-fade-leave-active,
  .splash-fade-enter-active .splash-dossie,
  .splash-fade-leave-active .splash-dossie,
  .splash-fechar {
    transition: none;
  }
}

:global(.movimento-reduzido) .splash-fade-enter-active,
:global(.movimento-reduzido) .splash-fade-leave-active,
:global(.movimento-reduzido) .splash-fade-enter-active .splash-dossie,
:global(.movimento-reduzido) .splash-fade-leave-active .splash-dossie,
:global(.movimento-reduzido) .splash-fechar {
  transition: none;
}
</style>
