<script setup>
import { onMounted, ref } from 'vue'
import RegistrySection from '../components/RegistrySection.vue'
import FiltrosSeguimiento from '../components/seguimiento/FiltrosSeguimiento.vue'
import FormularioSeguimiento from '../components/seguimiento/FormularioSeguimiento.vue'
import ModalEliminarCatalogo from '../components/catalogos/ModalEliminarCatalogo.vue'
import { eliminarSeguimiento, guardarSeguimiento, listarSeguimientos } from '../services/seguimientoDemanda'

const registros = ref([])
const pagina = ref(0)
const haySiguiente = ref(false)
const filtros = ref({})
const formatoCuantia = new Intl.NumberFormat('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const cargando = ref(true)
const ocupado = ref(false)
const errorCarga = ref('')
const error = ref('')
const aviso = ref('')
const editor = ref(null)
const eliminando = ref(null)

async function cargar(destino = pagina.value) {
  cargando.value = true
  errorCarga.value = ''
  try {
    let resultado = await listarSeguimientos(destino, filtros.value)
    if (!resultado.registros.length && destino > 0) {
      destino--
      resultado = await listarSeguimientos(destino, filtros.value)
    }
    pagina.value = destino
    registros.value = resultado.registros
    haySiguiente.value = resultado.haySiguiente
  } catch {
    errorCarga.value = 'No pudimos consultar los seguimientos. Revisa la conexión y tus permisos.'
  } finally {
    cargando.value = false
  }
}

onMounted(() => cargar())

function filtrar(valores) {
  filtros.value = valores
  pagina.value = 0
  aviso.value = ''
  cargar()
}

function editar(registro = null) {
  aviso.value = ''
  error.value = ''
  editor.value = { registro }
}

function confirmarEliminacion(registro) {
  aviso.value = ''
  error.value = ''
  eliminando.value = registro
}

function mensajeError(causa, mensaje) {
  if (causa.code === '42501' || causa.code === 'PGRST116') {
    return 'La operación no se aplicó. Revisa tus permisos o si el registro sigue disponible.'
  }
  if (causa.code === '23503') {
    return eliminando.value ? 'El seguimiento tiene un historial asociado y no se puede eliminar.'
      : 'El cliente o una de las opciones seleccionadas ya no está disponible.'
  }
  return mensaje
}

async function guardar(valores) {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  const id = editor.value.registro?.id_seguimiento_demanda
  try {
    await guardarSeguimiento(id, valores)
    editor.value = null
    aviso.value = id == null ? 'Seguimiento creado.' : 'Seguimiento actualizado.'
    await cargar()
  } catch (causa) {
    error.value = mensajeError(causa, 'No pudimos guardar el seguimiento.')
  } finally {
    ocupado.value = false
  }
}

async function eliminar() {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  try {
    await eliminarSeguimiento(eliminando.value.id_seguimiento_demanda)
    eliminando.value = null
    aviso.value = 'Seguimiento eliminado.'
    await cargar()
  } catch (causa) {
    error.value = mensajeError(causa, 'No pudimos eliminar el seguimiento.')
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <RegistrySection title="Seguimiento de demandas" description="Registro de expedientes y su seguimiento por cliente.">
    <div class="directorio">
      <header class="barra">
        <h2>Listado de seguimientos</h2>
        <button class="primary" type="button" :disabled="cargando || Boolean(errorCarga)" @click="editar()">Nuevo seguimiento</button>
      </header>
      <FiltrosSeguimiento :ocupado="cargando" @aplicar="filtrar" />

      <FormularioSeguimiento v-if="editor" :registro="editor.registro" :ocupado="ocupado" :error="error"
        @guardar="guardar" @cancelar="editor = null" />
      <ModalEliminarCatalogo v-if="eliminando" :description="eliminando.Expediente" singular="seguimiento"
        origen="del listado" :busy="ocupado" :error="error" @confirm="eliminar" @cancel="eliminando = null" />

      <p v-if="aviso" role="status">{{ aviso }}</p>
      <p v-if="cargando" role="status">Cargando seguimientos…</p>
      <div v-else-if="errorCarga">
        <p class="error" role="alert">{{ errorCarga }}</p>
        <button type="button" @click="cargar()">Reintentar</button>
      </div>
      <p v-else-if="!registros.length">{{ Object.values(filtros).some(Boolean) ? 'No hay seguimientos para esa búsqueda.' : 'No hay seguimientos disponibles.' }}</p>
      <template v-else>
        <div class="tabla" tabindex="0" role="region" aria-label="Listado de seguimientos">
          <table aria-label="Seguimiento de demandas">
            <thead>
              <tr><th scope="col">Expediente</th><th scope="col">Cliente</th><th scope="col">Demanda</th><th scope="col">Juzgado</th>
                <th scope="col">Seguimiento</th><th scope="col">Presentación</th><th scope="col" class="cuantia">Cuantía</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody>
              <tr v-for="registro in registros" :key="registro.id_seguimiento_demanda">
                <th scope="row">{{ registro.Expediente }}</th>
                <td>{{ registro.cliente?.NombreCompleto || '—' }}</td>
                <td>{{ registro.demanda?.Descripcion || '—' }}</td>
                <td>{{ registro.juzgado?.Descripcion || '—' }}</td>
                <td>{{ registro.seguimiento?.Descripcion || '—' }}</td>
                <td>{{ registro.FechaPresentacion }}</td>
                <td class="cuantia">{{ registro.cliente?.Cuantia == null ? '—' : formatoCuantia.format(registro.cliente.Cuantia) }}</td>
                <td><div class="acciones">
                  <a class="comentario" :href="'#/seguimiento-de-demandas/' + registro.id_seguimiento_demanda + '/historial'"
                    :aria-label="'Comentario de ' + registro.Expediente">Comentario</a>
                  <button type="button" :aria-label="'Editar ' + registro.Expediente" @click="editar(registro)">Editar</button>
                  <button class="borrar" type="button" :aria-label="'Eliminar ' + registro.Expediente"
                    @click="confirmarEliminacion(registro)">Eliminar</button>
                </div></td>
              </tr>
            </tbody>
          </table>
        </div>
        <nav v-if="pagina > 0 || haySiguiente" class="acciones" aria-label="Páginas de seguimientos">
          <button type="button" :disabled="pagina === 0" @click="cargar(pagina - 1)">Anterior</button>
          <span>Página {{ pagina + 1 }}</span>
          <button type="button" :disabled="!haySiguiente" @click="cargar(pagina + 1)">Siguiente</button>
        </nav>
      </template>
    </div>
  </RegistrySection>
</template>

<style scoped>
.comentario { display: inline-block; padding: .5rem .75rem; border: 1px solid var(--line); border-radius: .45rem; color: var(--ink); text-decoration: none; background: #f7f4ee; }
.comentario:hover { background: #eee6d7; }
.directorio { display: grid; gap: 1rem; }
.barra, .acciones { display: flex; align-items: center; flex-wrap: wrap; gap: .65rem; }
.barra { justify-content: space-between; }
.cuantia { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
h2, p { margin: 0; }
.barra .primary { width: auto; min-height: 2.75rem; margin: 0; }
button { padding: .5rem .75rem; border: 1px solid var(--line); border-radius: .45rem; }
button:not(.primary) { background: white; color: var(--ink); }
button:not(.primary):hover:enabled { background: #f3eee5; }
button.borrar { color: #922d2d; }
.tabla { overflow-x: auto; border: 1px solid var(--line); border-radius: .75rem; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th, td { padding: .8rem; }
thead { background: #f1ece2; }
tbody th, td { border-top: 1px solid var(--line); overflow-wrap: anywhere; }
tbody tr:nth-child(even) { background: #fbf9f5; }
</style>
