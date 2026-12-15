<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({ etiqueta: { type: String, required: true } })

const contenedor = ref(null)
const hayAnterior = ref(false)
const haySiguiente = ref(false)
let observador

function actualizar() {
  const elemento = contenedor.value
  hayAnterior.value = elemento.scrollLeft > 1
  haySiguiente.value = elemento.scrollLeft + elemento.clientWidth < elemento.scrollWidth - 1
}

function desplazar(direccion) {
  const elemento = contenedor.value
  elemento.scrollBy({ left: direccion * elemento.clientWidth })
  actualizar()
}

onMounted(() => {
  observador = new ResizeObserver(actualizar)
  observador.observe(contenedor.value)
  const tabla = contenedor.value.querySelector('table')
  if (tabla) observador.observe(tabla)
  actualizar()
})
onBeforeUnmount(() => observador?.disconnect())
</script>

<template>
  <div class="zona-tabla">
    <div v-if="hayAnterior || haySiguiente" class="controles" role="group" :aria-label="'Desplazar ' + etiqueta">
      <button type="button" :aria-disabled="!hayAnterior" @click="hayAnterior && desplazar(-1)">← Columnas anteriores</button>
      <button type="button" :aria-disabled="!haySiguiente" @click="haySiguiente && desplazar(1)">Más columnas →</button>
    </div>
    <div ref="contenedor" class="desplazamiento" role="region" :aria-label="etiqueta" @scroll="actualizar">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.zona-tabla { min-width: 0; }
.desplazamiento { overflow-x: auto; border: 1px solid var(--line); border-radius: .75rem; }
.controles { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .4rem; margin-bottom: .5rem; }
button { padding: .45rem .65rem; border: 1px solid var(--line); border-radius: .4rem; background: #fff; color: var(--ink); }
button[aria-disabled='true'] { opacity: .55; cursor: default; }
</style>
