<script setup>
import { computed, onMounted, ref } from 'vue'
import RegistrySection from '../components/RegistrySection.vue'
import { obtenerSeguimiento } from '../services/seguimientoDemanda'
import { tiposSeguimiento } from '../services/tiposSeguimiento'
import { listarHistorialDemanda, registrarComentario } from '../services/historialDemanda'

const props = defineProps({ seguimientoId: { type: String, required: true } })
const registro = ref(null)
const estados = ref([])
const estado = ref(null)
const comentario = ref('')
const historial = ref([])
const pagina = ref(0)
const haySiguiente = ref(false)
const cargando = ref(true)
const cargandoHistorial = ref(true)
const guardando = ref(false)
const errorCarga = ref('')
const errorCatalogo = ref('')
const errorHistorial = ref('')
const error = ref('')
const aviso = ref('')

const zona = 'America/Tegucigalpa'
const fechaHoy = new Intl.DateTimeFormat('es-HN', { dateStyle: 'long', timeZone: zona }).format(new Date())
const formatoFecha = new Intl.DateTimeFormat('es-HN', { dateStyle: 'long', timeZone: 'UTC' })
const formatoCuantia = new Intl.NumberFormat('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function mostrarFecha(fecha) {
  return fecha ? formatoFecha.format(new Date(fecha + 'T00:00:00Z')) : '—'
}

const detalle = computed(() => {
  const dato = registro.value
  if (!dato) return []
  return [
    ['Expediente', dato.Expediente],
    ['Cliente', dato.cliente?.NombreCompleto ?? dato.id_cliente],
    ['DNI', dato.cliente?.DNI],
    ['Tipo de demanda', dato.demanda?.Descripcion ?? dato.id_tipo_demanda],
    ['Tipo de juzgado', dato.juzgado?.Descripcion ?? dato.id_tipo_juzgado],
    ['Juez', dato.Juez],
    ['Fecha de presentación', mostrarFecha(dato.FechaPresentacion)],
    ['Cuantía del cliente', dato.cliente?.Cuantia == null ? '—' : formatoCuantia.format(dato.cliente.Cuantia)],
  ]
})

async function cargarDatos() {
  cargando.value = true
  errorCarga.value = ''
  errorCatalogo.value = ''
  const [resultado, catalogo] = await Promise.allSettled([
    obtenerSeguimiento(props.seguimientoId), tiposSeguimiento.listar(),
  ])
  if (resultado.status === 'fulfilled') {
    registro.value = resultado.value
    estado.value = resultado.value.id_tipo_seguimiento
  } else {
    errorCarga.value = 'No se pudo abrir el seguimiento. Verifica que exista y que tengas permiso para verlo.'
  }
  if (catalogo.status === 'fulfilled') estados.value = catalogo.value
  else errorCatalogo.value = 'No se pudieron cargar los estados disponibles.'
  cargando.value = false
}

async function cargarHistorial(destino = pagina.value) {
  cargandoHistorial.value = true
  errorHistorial.value = ''
  try {
    const resultado = await listarHistorialDemanda(props.seguimientoId, destino)
    historial.value = resultado.comentarios
    haySiguiente.value = resultado.haySiguiente
    pagina.value = destino
  } catch {
    errorHistorial.value = 'No se pudo consultar el historial. Intenta nuevamente.'
  } finally {
    cargandoHistorial.value = false
  }
}

onMounted(() => {
  void cargarDatos()
  void cargarHistorial()
})

async function guardar() {
  if (guardando.value) return
  error.value = ''
  aviso.value = ''
  const texto = comentario.value.trim()
  if (!texto || estado.value == null) {
    error.value = 'Selecciona un estado y escribe un comentario.'
    return
  }
  guardando.value = true
  try {
    await registrarComentario(props.seguimientoId, registro.value.id_tipo_seguimiento, estado.value, texto)
    comentario.value = ''
    aviso.value = 'Comentario guardado.'
    await Promise.all([cargarDatos(), cargarHistorial(0)])
  } catch (causa) {
    if (causa.code === '40001') {
      await cargarDatos()
      error.value = 'El estado cambió mientras editabas. Revisa el estado actual y vuelve a guardar.'
    } else {
      error.value = causa.code === '42501'
        ? 'Tu cuenta no tiene permiso para guardar comentarios en este seguimiento.'
        : 'No se pudo guardar el comentario. Intenta nuevamente.'
    }
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <RegistrySection title="Historial de la demanda" description="Datos del seguimiento y comentarios del expediente.">
    <div class="historial">
      <a class="volver" href="#/seguimiento-de-demandas">← Volver a seguimientos</a>

      <p v-if="cargando" role="status">Cargando seguimiento…</p>
      <div v-else-if="errorCarga">
        <p class="error" role="alert">{{ errorCarga }}</p>
        <button class="secundario" type="button" @click="cargarDatos">Reintentar</button>
      </div>
      <template v-else-if="registro">
        <section aria-labelledby="datos-seguimiento">
          <h2 id="datos-seguimiento">Datos del seguimiento</h2>
          <dl>
            <div v-for="[etiqueta, valor] in detalle" :key="etiqueta">
              <dt>{{ etiqueta }}</dt>
              <dd>{{ valor ?? '—' }}</dd>
            </div>
          </dl>
        </section>

        <form class="editor" aria-labelledby="nuevo-comentario" @submit.prevent="guardar">
          <h2 id="nuevo-comentario">Nuevo comentario</h2>
          <div class="campos">
            <label>Estado de la demanda
              <select v-model="estado" class="access-input" required :disabled="guardando || Boolean(errorCatalogo)">
                <option v-if="!estados.some(opcion => opcion.id_tipo_seguimiento === registro.id_tipo_seguimiento)"
                  :value="registro.id_tipo_seguimiento">{{ registro.seguimiento?.Descripcion ?? 'Estado actual' }}</option>
                <option v-for="opcion in estados" :key="opcion.id_tipo_seguimiento" :value="opcion.id_tipo_seguimiento">
                  {{ opcion.Descripcion }}
                </option>
              </select>
            </label>
            <div class="fecha"><strong>Fecha del comentario</strong><span>{{ fechaHoy }}</span></div>
          </div>
          <label>Comentario
            <textarea v-model="comentario" class="access-input" rows="4" required :disabled="guardando"></textarea>
          </label>
          <div v-if="errorCatalogo">
            <p class="error" role="alert">{{ errorCatalogo }}</p>
            <button class="secundario" type="button" @click="cargarDatos">Reintentar</button>
          </div>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button class="primary" type="submit" :disabled="guardando || Boolean(errorCatalogo)">
            {{ guardando ? 'Guardando…' : 'Guardar comentario' }}
          </button>
        </form>

        <p v-if="aviso" role="status">{{ aviso }}</p>
        <section aria-labelledby="comentarios" class="comentarios">
          <h2 id="comentarios">Comentarios del historial</h2>
          <p v-if="cargandoHistorial" role="status">Cargando comentarios…</p>
          <div v-else-if="errorHistorial">
            <p class="error" role="alert">{{ errorHistorial }}</p>
            <button class="secundario" type="button" @click="cargarHistorial()">Reintentar</button>
          </div>
          <p v-else-if="!historial.length">Este seguimiento todavía no tiene comentarios.</p>
          <ol v-else>
            <li v-for="entrada in historial" :key="entrada.id_historial_demanda">
              <time :datetime="entrada.Fecha">{{ mostrarFecha(entrada.Fecha) }}</time>
              <p>{{ entrada.Comentario }}</p>
            </li>
          </ol>
          <nav v-if="pagina > 0 || haySiguiente" class="paginacion" aria-label="Páginas del historial">
            <button class="secundario" type="button" :disabled="pagina === 0 || cargandoHistorial" @click="cargarHistorial(pagina - 1)">Anterior</button>
            <span>Página {{ pagina + 1 }}</span>
            <button class="secundario" type="button" :disabled="!haySiguiente || cargandoHistorial" @click="cargarHistorial(pagina + 1)">Siguiente</button>
          </nav>
        </section>
      </template>
    </div>
  </RegistrySection>
</template>

<style scoped>
.historial { display: grid; gap: 1.4rem; }
.volver { justify-self: start; color: var(--ink); text-underline-offset: .2em; }
h2, p { margin: 0; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: .85rem 1.25rem; margin: .9rem 0 0; }
dt, .fecha strong { color: var(--muted); font-size: .85rem; }
dd { margin: .3rem 0 0; overflow-wrap: anywhere; }
.editor, .comentarios { display: grid; gap: .85rem; }
.editor { background: #f7f4ee; border: 1px solid var(--line); padding: 1rem; border-radius: .65rem; }
.campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem; }
label, .fecha { display: grid; gap: .4rem; align-content: start; }
label { font-weight: 650; }
textarea { font: inherit; resize: vertical; }
.primary { width: auto; justify-self: start; }
ol { list-style: none; margin: 0; padding: 0; }
li { border-top: 1px solid var(--line); padding: .85rem 0; }
li p { margin-top: .4rem; white-space: pre-wrap; overflow-wrap: anywhere; }
time { color: var(--muted); font-size: .85rem; }
.paginacion { display: flex; align-items: center; flex-wrap: wrap; gap: .65rem; }
.secundario { border: 1px solid var(--line); padding: .5rem .75rem; border-radius: .45rem; color: var(--ink); background: white; }
</style>
