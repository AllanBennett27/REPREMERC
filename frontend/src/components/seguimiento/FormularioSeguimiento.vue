<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import BuscadorCliente from './BuscadorCliente.vue'
import { cargarCatalogos } from '../../services/seguimientoDemanda'

const props = defineProps({ registro: Object, ocupado: Boolean, error: String })
const emitir = defineEmits(['guardar', 'cancelar'])
const modal = ref(null)
const confirmacion = ref(null)
const errorLocal = ref('')
const errorCatalogos = ref('')
const cargando = ref(true)
const catalogos = ref({})
const campos = [
  { clave: 'id_tipo_juzgado', lista: 'juzgados', etiqueta: 'Tipo de juzgado' },
  { clave: 'id_tipo_demanda', lista: 'demandas', etiqueta: 'Tipo de demanda' },
  { clave: 'id_tipo_seguimiento', lista: 'seguimientos', etiqueta: 'Tipo de seguimiento' },
]
const cliente = ref(props.registro ? {
  id_cliente: props.registro.id_cliente,
  NombreCompleto: props.registro.cliente?.NombreCompleto ?? 'Cliente asignado',
} : null)
const datos = reactive({
  Expediente: props.registro?.Expediente ?? '',
  Juez: props.registro?.Juez ?? '',
  FechaPresentacion: props.registro?.FechaPresentacion ?? '',
  id_tipo_juzgado: props.registro?.id_tipo_juzgado ?? '',
  id_tipo_demanda: props.registro?.id_tipo_demanda ?? '',
  id_tipo_seguimiento: props.registro?.id_tipo_seguimiento ?? '',
})

async function cargar() {
  cargando.value = true
  errorCatalogos.value = ''
  try {
    catalogos.value = await cargarCatalogos()
  } catch {
    errorCatalogos.value = 'No se pudieron cargar los catálogos. Revisa la conexión y tus permisos.'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  modal.value.showModal()
  void cargar()
})
onBeforeUnmount(() => {
  confirmacion.value?.close()
  modal.value?.close()
})

function cancelar() {
  if (!props.ocupado) confirmacion.value.showModal()
}

function guardar() {
  if (props.ocupado || cargando.value || errorCatalogos.value) return
  errorLocal.value = ''
  if (!cliente.value) {
    errorLocal.value = 'Busca y selecciona un cliente de la lista.'
    return
  }
  const expediente = datos.Expediente.trim()
  if (!expediente) {
    errorLocal.value = 'Escribe el número de expediente.'
    return
  }
  emitir('guardar', { ...datos, Expediente: expediente, Juez: datos.Juez.trim() || null, id_cliente: cliente.value.id_cliente })
}
</script>

<template>
  <dialog ref="modal" class="formulario" aria-labelledby="titulo-seguimiento" @cancel.prevent="cancelar">
    <form @submit.prevent="guardar">
      <header class="editor-header">
        <h2 id="titulo-seguimiento">{{ registro ? 'Editar seguimiento' : 'Nuevo seguimiento' }}</h2>
        <button class="close" type="button" aria-label="Cerrar" :disabled="ocupado" @click="cancelar">×</button>
      </header>
      <div class="editor-body">
        <fieldset :disabled="ocupado">
          <BuscadorCliente v-model="cliente" class="ancho" :ocupado="ocupado" />
          <label>Expediente <input v-model="datos.Expediente" class="access-input" required autofocus /></label>
          <label>Fecha de presentación <input v-model="datos.FechaPresentacion" type="date" class="access-input" required /></label>
          <label v-for="campo in campos" :key="campo.clave">
            {{ campo.etiqueta }}
            <select v-model="datos[campo.clave]" class="access-input" required :disabled="cargando">
              <option value="" disabled>Selecciona una opción</option>
              <option v-if="datos[campo.clave] && !catalogos[campo.lista]?.some(item => item[campo.clave] === datos[campo.clave])"
                :value="datos[campo.clave]">Opción asignada</option>
              <option v-for="item in catalogos[campo.lista]" :key="item[campo.clave]" :value="item[campo.clave]">{{ item.Descripcion }}</option>
            </select>
          </label>
          <label>Juez <input v-model="datos.Juez" class="access-input" /></label>
        </fieldset>
        <p v-if="cargando" role="status">Cargando catálogos…</p>
        <p v-if="!cargando && !errorCatalogos && campos.some(campo => !datos[campo.clave] && !catalogos[campo.lista]?.length)" role="status">
          Para guardar, cada catálogo debe tener al menos una opción disponible.
        </p>
        <div v-if="errorCatalogos">
          <p class="error" role="alert">{{ errorCatalogos }}</p>
          <button class="cancel" type="button" @click="cargar">Reintentar</button>
        </div>
        <p v-if="errorLocal || error" class="error" role="alert">{{ errorLocal || error }}</p>
      </div>
      <footer class="actions">
        <button class="cancel" type="button" :disabled="ocupado" @click="cancelar">Cancelar</button>
        <button class="primary" type="submit" :disabled="ocupado || cargando || Boolean(errorCatalogos)">
          {{ ocupado ? 'Guardando…' : 'Guardar' }}
        </button>
      </footer>
    </form>
  </dialog>

  <dialog ref="confirmacion" aria-labelledby="titulo-descartar-seguimiento">
    <header class="editor-header"><h2 id="titulo-descartar-seguimiento">¿Salir sin guardar?</h2></header>
    <div class="editor-body"><p>Los cambios del formulario se perderán.</p></div>
    <footer class="actions">
      <button class="cancel" type="button" autofocus @click="confirmacion.close()">Seguir editando</button>
      <button class="primary" type="button" @click="emitir('cancelar')">Salir sin guardar</button>
    </footer>
  </dialog>
</template>

<style scoped src="../catalogos/modalCatalogo.css"></style>
<style scoped>
.formulario { width: min(44rem, calc(100% - 2rem)); }
fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .85rem; padding: 0; margin: 0; border: 0; min-width: 0; }
fieldset > label { display: grid; gap: .35rem; font-weight: 650; }
.ancho { grid-column: 1 / -1; }
@media (max-width: 500px) { fieldset { grid-template-columns: 1fr; } }
</style>
