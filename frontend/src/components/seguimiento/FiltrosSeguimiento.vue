<script setup>
import { reactive, ref } from 'vue'

defineProps({ ocupado: Boolean })
const emitir = defineEmits(['aplicar'])
const datos = reactive({ cliente: '', minimo: '', maximo: '' })
const error = ref('')

function aplicar() {
  error.value = ''
  const minimo = datos.minimo.trim().replace(',', '.')
  const maximo = datos.maximo.trim().replace(',', '.')
  const formato = /^-?\d{1,13}(\.\d{1,2})?$/
  if ([minimo, maximo].some(valor => valor && !formato.test(valor))) {
    error.value = 'Escribe una cuantía válida con hasta dos decimales.'
    return
  }
  if (minimo && maximo && Number(minimo) > Number(maximo)) {
    error.value = 'La cuantía mínima debe ser menor o igual a la máxima.'
    return
  }
  emitir('aplicar', { cliente: datos.cliente.trim(), minimo, maximo })
}

function limpiar() {
  Object.assign(datos, { cliente: '', minimo: '', maximo: '' })
  aplicar()
}
</script>

<template>
  <form class="filtros" aria-label="Filtros de seguimiento" @submit.prevent="aplicar" @input="error = ''">
    <label class="cliente">Cliente
      <input v-model="datos.cliente" class="access-input" type="search" placeholder="Nombre o DNI" :disabled="ocupado" />
    </label>
    <label>Cuantía mínima
      <input v-model="datos.minimo" class="access-input" inputmode="decimal" placeholder="Desde" :disabled="ocupado" />
    </label>
    <label>Cuantía máxima
      <input v-model="datos.maximo" class="access-input" inputmode="decimal" placeholder="Hasta" :disabled="ocupado" />
    </label>
    <div class="acciones">
      <button class="primary" type="submit" :disabled="ocupado">Aplicar filtros</button>
      <button class="limpiar" type="button" :disabled="ocupado" @click="limpiar">Limpiar</button>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </form>
</template>

<style scoped>
.filtros {
  display: grid;
  grid-template-columns: minmax(11rem, 2fr) repeat(2, minmax(8rem, 1fr)) auto;
  align-items: end;
  gap: .85rem;
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: .65rem;
  background: #f7f4ee;
}
label { min-width: 0; display: grid; gap: .35rem; font-size: .85rem; font-weight: 650; }
.filtros input { min-height: 2.65rem; }
.acciones { display: flex; flex-wrap: wrap; gap: .5rem; }
.acciones button { width: auto; min-height: 2.65rem; margin: 0; padding: .45rem .7rem; border-radius: .45rem; }
.limpiar { border: 1px solid var(--line); background: white; color: var(--ink); }
.limpiar:hover:enabled { background: #f0ebe0; }
p { grid-column: 1 / -1; margin: 0; }
@media (max-width: 1250px) {
  .filtros { grid-template-columns: minmax(10rem, 2fr) repeat(2, minmax(7rem, 1fr)); }
  .acciones { grid-column: 1 / -1; }
}
@media (max-width: 580px) {
  .filtros { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cliente { grid-column: 1 / -1; }
}
</style>
