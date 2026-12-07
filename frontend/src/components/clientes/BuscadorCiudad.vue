<script setup>
import { computed, nextTick, ref } from 'vue'

const props = defineProps({ ciudades: Array, ocupado: Boolean })
const ciudad = defineModel({ default: null })
const busqueda = ref('')
const abierto = ref(false)
const activo = ref(-1)

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es')
}

function etiqueta(opcion) {
  const departamento = opcion.departamento?.Descripcion
  return departamento ? opcion.Descripcion + ' · ' + departamento : opcion.Descripcion
}

const seleccion = computed(() => props.ciudades.find(opcion => opcion.id_ciudad === ciudad.value))
const etiquetaActual = computed(() => seleccion.value ? etiqueta(seleccion.value) : ciudad.value == null ? '' : 'Ciudad asignada')
const resultados = computed(() => {
  const termino = normalizar(busqueda.value.trim())
  const coincidencias = props.ciudades.filter(opcion => normalizar(etiqueta(opcion)).includes(termino))
  return termino ? coincidencias : [{ id_ciudad: null, Descripcion: 'Sin ciudad' }, ...coincidencias]
})

function abrir() {
  if (props.ocupado || abierto.value) return
  busqueda.value = ''
  activo.value = -1
  abierto.value = true
}

function cerrar() {
  abierto.value = false
  activo.value = -1
}

function escribir(evento) {
  abrir()
  busqueda.value = evento.target.value
  activo.value = -1
}

function elegir(opcion) {
  ciudad.value = opcion.id_ciudad
  cerrar()
}

async function mover(direccion) {
  abrir()
  const cantidad = resultados.value.length
  if (!cantidad) return
  activo.value = activo.value < 0
    ? (direccion > 0 ? 0 : cantidad - 1)
    : Math.max(0, Math.min(cantidad - 1, activo.value + direccion))
  await nextTick()
  document.getElementById('cliente-ciudad-opcion-' + activo.value)?.scrollIntoView({ block: 'nearest' })
}

function confirmar(evento) {
  if (!abierto.value) return
  evento.preventDefault()
  if (activo.value >= 0) elegir(resultados.value[activo.value])
}

function escapar(evento) {
  if (!abierto.value) return
  evento.preventDefault()
  evento.stopPropagation()
  cerrar()
}
</script>

<template>
  <div class="buscador">
    <label for="cliente-ciudad">Ciudad</label>
    <div class="selector">
      <input id="cliente-ciudad" class="access-input" type="text" role="combobox"
        :value="abierto ? busqueda : etiquetaActual" placeholder="Buscar ciudad o departamento"
        autocomplete="off" aria-autocomplete="list" aria-controls="cliente-ciudad-opciones"
        :aria-expanded="abierto" :aria-activedescendant="activo < 0 ? undefined : 'cliente-ciudad-opcion-' + activo"
        :disabled="ocupado" @focus="abrir" @click="abrir" @blur="cerrar" @input="escribir"
        @keydown.down.prevent="mover(1)" @keydown.up.prevent="mover(-1)"
        @keydown.enter="confirmar" @keydown.esc="escapar" />
      <span class="flecha" aria-hidden="true">⌄</span>
    </div>
    <div v-show="abierto" class="opciones">
      <ul id="cliente-ciudad-opciones" role="listbox" aria-label="Ciudades">
        <li v-for="(opcion, indice) in resultados" :id="'cliente-ciudad-opcion-' + indice"
          :key="opcion.id_ciudad ?? 'ninguna'" role="option" :aria-selected="opcion.id_ciudad === ciudad"
          :class="{ activa: activo === indice }" @mousedown.prevent @click="elegir(opcion)">
          {{ etiqueta(opcion) }}
        </li>
      </ul>
      <p v-if="!resultados.length" role="status">No se encontraron ciudades.</p>
    </div>
  </div>
</template>

<style scoped>
.buscador { display: grid; gap: .45rem; }
label { font-weight: 650; }
.selector { position: relative; }
.selector input { padding-right: 2.25rem; }
.flecha { position: absolute; right: .9rem; top: .65rem; pointer-events: none; color: var(--muted); }
.opciones { max-height: 11rem; overflow: auto; border: 1px solid var(--line); border-radius: .45rem; background: white; }
ul { list-style: none; margin: 0; padding: .25rem; }
li { padding: .55rem .65rem; border-radius: .3rem; cursor: pointer; }
li:hover, li.activa { background: #eee6d7; }
li[aria-selected='true'] { font-weight: 650; }
p { margin: 0; padding: .65rem; color: var(--muted); }
</style>
