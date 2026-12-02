<script setup>
import { onMounted, ref } from 'vue'
import RegistrySection from '../RegistrySection.vue'
import ModalEliminarCatalogo from './ModalEliminarCatalogo.vue'
import FormularioCatalogo from './FormularioCatalogo.vue'
const props = defineProps({
  titulo: String, descripcion: String, singular: String, plural: String,
  clave: String, operaciones: Object,
  textoNuevo: { type: String, default: 'Nuevo Tipo' },
})

const records = ref([])
const loading = ref(true)
const busy = ref(false)
const loadError = ref('')
const error = ref('')
const notice = ref('')
const editor = ref(null)
const removing = ref(null)

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    records.value = await props.operaciones.listar()
  } catch {
    loadError.value = 'No pudimos consultar el catálogo. Revisa la conexión y tus permisos.'
  } finally {
    loading.value = false
  }
}

onMounted(load)

function startEdit(record = null) {
  error.value = ''
  notice.value = ''
  editor.value = { record }
}

function startDelete(record) {
  error.value = ''
  notice.value = ''
  removing.value = record
}

function mutationMessage(cause, fallback) {
  if (cause.code === '23503') return 'Este registro está asociado a otros registros y no se puede eliminar.'
  if (cause.code === '42501' || cause.code === 'PGRST116') {
    return 'La operación no se aplicó. Revisa tus permisos o si el registro sigue disponible.'
  }
  return fallback
}

async function save(description) {
  if (busy.value) return
  const id = editor.value.record?.[props.clave]
  busy.value = true
  error.value = ''
  try {
    await props.operaciones.guardar(id, description)
    editor.value = null
    notice.value = id == null ? 'Registro creado.' : 'Registro actualizado.'
    await load()
  } catch (cause) {
    error.value = mutationMessage(cause, 'No pudimos guardar el registro.')
  } finally {
    busy.value = false
  }
}

async function remove() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await props.operaciones.eliminar(removing.value[props.clave])
    removing.value = null
    notice.value = 'Registro eliminado.'
    await load()
  } catch (cause) {
    error.value = mutationMessage(cause, 'No pudimos eliminar el registro.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <RegistrySection :title="titulo" :description="descripcion">
    <div class="catalog">
      <div class="toolbar">
        <button class="primary" type="button"
          :disabled="loading || Boolean(loadError)" @click="startEdit()">{{ textoNuevo }}</button>
      </div>

      <FormularioCatalogo v-if="editor" :record="editor.record" :singular="singular" :busy="busy" :error="error"
        @save="save" @cancel="editor = null; error = ''" />

      <ModalEliminarCatalogo v-if="removing" :description="removing.Descripcion" :singular="singular"
        :busy="busy" :error="error" @confirm="remove" @cancel="removing = null; error = ''" />

      <p v-if="notice" role="status">{{ notice }}</p>
      <p v-if="loading" role="status">Cargando {{ plural }}…</p>
      <div v-else-if="loadError">
        <p class="error" role="alert">{{ loadError }}</p>
        <button type="button" @click="load">Reintentar</button>
      </div>
      <p v-else-if="!records.length">No hay {{ plural }} disponibles.</p>
      <div v-else class="table-scroll" tabindex="0" role="region" :aria-label="'Listado de ' + plural">
        <table :aria-label="titulo">
          <thead><tr><th scope="col">Descripción</th><th scope="col">Acciones</th></tr></thead>
          <tbody>
            <tr v-for="record in records" :key="record[clave]">
              <td>{{ record.Descripcion }}</td>
              <td>
                <div class="actions">
                  <button type="button"
                    :aria-label="'Editar ' + record.Descripcion" @click="startEdit(record)">Editar</button>
                  <button type="button"
                    class="delete-action" :aria-label="'Eliminar ' + record.Descripcion" @click="startDelete(record)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </RegistrySection>
</template>

<style scoped>
.catalog { display: grid; gap: 1rem; }
.toolbar, .actions { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; }
.toolbar { justify-content: space-between; gap: 1rem; }
.toolbar h2, p { margin: 0; }
.toolbar .primary { width: auto; min-height: 2.75rem; margin: 0; gap: .55rem; }
.toolbar .primary span { font-size: 1.2rem; line-height: 1; }
button { padding: .5rem .75rem; border: 1px solid var(--line); border-radius: .45rem; background: white; color: var(--ink); }
button:disabled { cursor: default; }
button:not(.primary):hover { background: #f3eee5; }
.table-scroll { overflow-x: auto; border: 1px solid var(--line); border-radius: .75rem; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th, td { padding: .85rem clamp(.6rem, 2vw, 1.1rem); }
th { background: #f1ece2; color: var(--ink); font-size: .85rem; }
td { border-top: 1px solid var(--line); }
td:first-child { overflow-wrap: anywhere; font-weight: 600; }
tbody tr:nth-child(even) { background: #fbf9f5; }
tbody tr:hover { background: #f7f3eb; }
th:last-child { width: 1%; }
td .actions { justify-content: flex-end; flex-wrap: nowrap; }
.delete-action { color: #922d2d; }
@media (max-width: 500px) {
  td .actions { flex-wrap: wrap; }
}
</style>
