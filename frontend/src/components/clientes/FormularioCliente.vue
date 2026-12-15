<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import BuscadorCiudad from './BuscadorCiudad.vue'
import { listarCiudades, listarProveedores } from '../../services/clientes'

const props = defineProps({ cliente: Object, ocupado: Boolean, error: String })
const emitir = defineEmits(['guardar', 'cancelar'])
const modal = ref(null)
const confirmacion = ref(null)
const ciudades = ref([])
const proveedores = ref([])
const cargandoOpciones = ref(false)
const errorOpciones = ref('')
const errorFormulario = ref('')
const datos = reactive({
  NombreCompleto: props.cliente?.NombreCompleto ?? '',
  DNI: props.cliente?.DNI ?? '',
  codigo_cliente: props.cliente?.codigo_cliente ?? '',
  Telefono: props.cliente?.Telefono ?? '',
  Direccion: props.cliente?.Direccion ?? '',
  Cuantia: props.cliente?.Cuantia == null ? '' : String(props.cliente.Cuantia),
  id_ciudad: props.cliente?.id_ciudad ?? null,
  id_proveedor: props.cliente?.id_proveedor ?? null,
})

async function cargarOpciones() {
  cargandoOpciones.value = true
  errorOpciones.value = ''
  const [resultadoCiudades, resultadoProveedores] = await Promise.allSettled([
    listarCiudades(), listarProveedores(),
  ])
  if (resultadoCiudades.status === 'fulfilled') ciudades.value = resultadoCiudades.value
  if (resultadoProveedores.status === 'fulfilled') proveedores.value = resultadoProveedores.value
  if (resultadoCiudades.status === 'rejected' || resultadoProveedores.status === 'rejected') {
    errorOpciones.value = 'No se pudieron cargar todos los catálogos. Revisa tu conexión y el permiso catalogos.ver.'
  }
  cargandoOpciones.value = false
}

onMounted(() => {
  modal.value.showModal()
  void cargarOpciones()
})
onBeforeUnmount(() => {
  confirmacion.value?.close()
  modal.value?.close()
})

function cancelar() {
  if (!props.ocupado) confirmacion.value.showModal()
}

function guardar() {
  errorFormulario.value = ''
  const nombre = datos.NombreCompleto.trim()
  const cuantia = datos.Cuantia.trim().replace(',', '.')
  if (!nombre) {
    errorFormulario.value = 'Escribe el nombre completo.'
    return
  }
  if (cuantia && !/^-?\d{1,13}(\.\d{1,2})?$/.test(cuantia)) {
    errorFormulario.value = 'Escribe una cuantía de hasta 13 dígitos enteros y 2 decimales.'
    return
  }
  emitir('guardar', {
    ...datos,
    NombreCompleto: nombre,
    DNI: datos.DNI.trim(),
    codigo_cliente: datos.codigo_cliente.trim() || null,
    Telefono: datos.Telefono.trim() || null,
    Direccion: datos.Direccion.trim() || null,
    Cuantia: cuantia || null,
  })
}
</script>

<template>
  <dialog ref="modal" class="formulario" aria-labelledby="titulo-cliente" @cancel.prevent="cancelar">
    <form @submit.prevent="guardar">
      <header class="editor-header">
        <h2 id="titulo-cliente">{{ cliente ? 'Editar cliente' : 'Nuevo cliente' }}</h2>
        <button class="close" type="button" aria-label="Cerrar" :disabled="ocupado" @click="cancelar">×</button>
      </header>
      <div class="editor-body">
        <fieldset :disabled="ocupado">
          <label class="ancho">Nombre completo <input v-model="datos.NombreCompleto" class="access-input" required maxlength="200" autofocus /></label>
          <label>DNI <input v-model="datos.DNI" class="access-input" required maxlength="15"
            pattern="[0-9]{4}-[0-9]{4}-[0-9]{5}" placeholder="0000-0000-00000" /></label>
          <label>Código de cliente <input v-model="datos.codigo_cliente" class="access-input" maxlength="50" /></label>
          <label>Teléfono <input v-model="datos.Telefono" type="tel" class="access-input" maxlength="30" /></label>
          <label>Cuantía <input v-model="datos.Cuantia" inputmode="decimal" class="access-input" maxlength="17" /></label>
          <BuscadorCiudad v-model="datos.id_ciudad" class="ancho" :ciudades="ciudades" :ocupado="cargandoOpciones || ocupado" />
          <label class="ancho">Proveedor
            <select v-model="datos.id_proveedor" class="access-input" :disabled="cargandoOpciones">
              <option :value="null">Sin proveedor</option>
              <option v-if="datos.id_proveedor != null && !proveedores.some(item => item.id_proveedor === datos.id_proveedor)"
                :value="datos.id_proveedor">Proveedor asignado</option>
              <option v-for="proveedor in proveedores" :key="proveedor.id_proveedor" :value="proveedor.id_proveedor">{{ proveedor.Descripcion }}</option>
            </select>
          </label>
          <label class="ancho">Dirección <textarea v-model="datos.Direccion" class="access-input" rows="2"></textarea></label>
        </fieldset>
        <p v-if="cargandoOpciones" role="status">Cargando ciudades y proveedores…</p>
        <div v-if="errorOpciones">
          <p class="error" role="alert">{{ errorOpciones }}</p>
          <button class="cancel" type="button" :disabled="ocupado" @click="cargarOpciones">Reintentar</button>
        </div>
        <p v-if="errorFormulario || error" class="error" role="alert">{{ errorFormulario || error }}</p>
      </div>
      <footer class="actions">
        <button class="cancel" type="button" :disabled="ocupado" @click="cancelar">Cancelar</button>
        <button class="primary" type="submit" :disabled="ocupado">{{ ocupado ? 'Guardando…' : 'Guardar' }}</button>
      </footer>
    </form>
  </dialog>

  <dialog ref="confirmacion" aria-labelledby="titulo-cancelar-cliente">
    <header class="editor-header"><h2 id="titulo-cancelar-cliente">¿Salir sin guardar?</h2></header>
    <div class="editor-body"><p>Los cambios del formulario se perderán.</p></div>
    <footer class="actions">
      <button class="cancel" type="button" autofocus @click="confirmacion.close()">Seguir editando</button>
      <button class="primary" type="button" @click="emitir('cancelar')">Salir sin guardar</button>
    </footer>
  </dialog>
</template>

<style scoped src="../catalogos/modalCatalogo.css"></style>
<style scoped>
.formulario { width: min(42rem, calc(100% - 2rem)); }
fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .85rem; padding: 0; margin: 0; border: 0; min-width: 0; }
fieldset > label { display: grid; gap: .35rem; font-weight: 650; }
.ancho { grid-column: 1 / -1; }
textarea { font: inherit; resize: vertical; }
@media (max-width: 500px) { fieldset { grid-template-columns: 1fr; } }
</style>
