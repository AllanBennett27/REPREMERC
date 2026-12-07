<script setup>
import { ref, watch } from 'vue'
import { buscarClientes } from '../../services/seguimientoDemanda'

defineProps({ ocupado: Boolean })
const cliente = defineModel({ default: null })
const texto = ref('')
const abierto = ref(false)
const resultados = ref([])
const estado = ref('')
const activo = ref(-1)

watch([texto, abierto], ([valor, mostrando], _anterior, limpiar) => {
  resultados.value = []
  activo.value = -1
  estado.value = ''
  const termino = valor.trim()
  if (!mostrando || termino.length < 2) return
  estado.value = 'Buscando clientes…'
  const controlador = new AbortController()
  const espera = setTimeout(async () => {
    try {
      const encontrados = await buscarClientes(termino, controlador.signal)
      if (controlador.signal.aborted) return
      resultados.value = encontrados
      estado.value = encontrados.length ? '' : 'No se encontraron clientes.'
    } catch {
      if (!controlador.signal.aborted) estado.value = 'No se pudo buscar. Revisa la conexión y tus permisos.'
    }
  }, 250)
  limpiar(() => {
    clearTimeout(espera)
    controlador.abort()
  })
})

function abrir() {
  if (abierto.value) return
  texto.value = ''
  abierto.value = true
}

function elegir(opcion) {
  cliente.value = opcion
  abierto.value = false
}

function mover(paso) {
  if (!abierto.value) abrir()
  if (!resultados.value.length) return
  activo.value = activo.value < 0 && paso < 0
    ? resultados.value.length - 1
    : Math.max(0, Math.min(resultados.value.length - 1, activo.value + paso))
  document.getElementById('opcion-cliente-' + activo.value)?.scrollIntoView({ block: 'nearest' })
}

function confirmar(evento) {
  if (!abierto.value) return
  evento.preventDefault()
  if (resultados.value[activo.value]) elegir(resultados.value[activo.value])
}

function escapar(evento) {
  if (!abierto.value) return
  evento.preventDefault()
  evento.stopPropagation()
  abierto.value = false
}
</script>

<template>
  <div class="selector">
    <label for="buscar-cliente">Cliente</label>
    <input id="buscar-cliente" class="access-input" role="combobox" autocomplete="off"
      placeholder="Escribe el nombre o DNI" :value="abierto ? texto : cliente?.NombreCompleto"
      :disabled="ocupado" :aria-expanded="abierto" aria-autocomplete="list" aria-controls="opciones-clientes"
      :aria-activedescendant="abierto && activo >= 0 ? 'opcion-cliente-' + activo : undefined"
      @focus="abrir" @click="abrir" @blur="abierto = false" @input="abrir(); texto = $event.target.value"
      @keydown.down.prevent="mover(1)" @keydown.up.prevent="mover(-1)"
      @keydown.enter="confirmar" @keydown.esc="escapar" />
    <ul v-show="abierto" id="opciones-clientes" role="listbox" aria-label="Clientes encontrados">
      <li v-for="(opcion, indice) in resultados" :id="'opcion-cliente-' + indice" :key="opcion.id_cliente"
        role="option" :aria-selected="opcion.id_cliente === cliente?.id_cliente" :class="{ activo: indice === activo }"
        @mousedown.prevent @click="elegir(opcion)">{{ opcion.NombreCompleto }} · {{ opcion.DNI }}</li>
    </ul>
    <p v-if="abierto" role="status">{{ estado || (texto.trim().length < 2 ? 'Escribe al menos dos caracteres.' : '') }}</p>
  </div>
</template>

<style scoped>
.selector { display: grid; gap: .4rem; }
label { font-weight: 650; }
ul { max-height: 10rem; overflow: auto; list-style: none; margin: 0; padding: .25rem; }
ul:empty { display: none; }
li { padding: .5rem; border-radius: .35rem; cursor: pointer; }
li:hover, li.activo { background: #eee6d7; }
p { color: var(--muted); margin: 0; }
p:empty { display: none; }
</style>
