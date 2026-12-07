<script setup>
import { reactive } from 'vue'

defineProps({ ocupado: Boolean })
const emitir = defineEmits(['aplicar'])
const campos = [
  { clave: 'NombreCompleto', etiqueta: 'Nombre' },
  { clave: 'DNI', etiqueta: 'DNI' },
  { clave: 'Telefono', etiqueta: 'Teléfono' },
  { clave: 'codigo_cliente', etiqueta: 'Código de cliente' },
  { clave: 'ciudad.Descripcion', etiqueta: 'Ciudad' },
]
const valores = reactive({})

function limpiar() {
  for (const { clave } of campos) valores[clave] = ''
  emitir('aplicar', {})
}
</script>

<template>
  <form class="filtros" aria-label="Filtros de clientes" @submit.prevent="emitir('aplicar', { ...valores })">
    <label v-for="campo in campos" :key="campo.clave">
      {{ campo.etiqueta }}
      <input v-model="valores[campo.clave]" class="access-input" type="search" :disabled="ocupado" />
    </label>
    <div class="acciones">
      <button class="primary" type="submit" :disabled="ocupado">Filtrar</button>
      <button class="limpiar" type="button" :disabled="ocupado" @click="limpiar">Limpiar filtros</button>
    </div>
  </form>
</template>

<style scoped>
.filtros { display: grid; grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr)); gap: .75rem; }
label { display: grid; gap: .35rem; font-size: .85rem; font-weight: 650; }
.filtros input { min-height: 2.5rem; }
.acciones { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: .6rem; }
.acciones button { width: auto; min-height: 2.5rem; margin: 0; padding: .5rem .85rem; border-radius: .45rem; }
.limpiar { border: 1px solid var(--line); background: #fff; color: var(--ink); }
.limpiar:hover:enabled { background: #f3eee5; }
</style>
