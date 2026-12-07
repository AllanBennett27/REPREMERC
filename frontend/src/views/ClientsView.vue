<script setup>
import { onMounted, ref } from 'vue'
import RegistrySection from '../components/RegistrySection.vue'
import FiltrosClientes from '../components/clientes/FiltrosClientes.vue'
import FormularioCliente from '../components/clientes/FormularioCliente.vue'
import ModalEliminarCatalogo from '../components/catalogos/ModalEliminarCatalogo.vue'
import { eliminarCliente, guardarCliente, listarClientes } from '../services/clientes'

const clientes = ref([])
const pagina = ref(0)
const filtros = ref({})
const haySiguiente = ref(false)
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
    let resultado = await listarClientes(destino, filtros.value)
    while (!resultado.registros.length && destino > 0) {
      destino--
      resultado = await listarClientes(destino, filtros.value)
    }
    pagina.value = destino
    clientes.value = resultado.registros
    haySiguiente.value = resultado.haySiguiente
  } catch {
    errorCarga.value = 'No pudimos consultar los clientes. Revisa la conexión y tus permisos.'
  } finally {
    cargando.value = false
  }
}

onMounted(() => cargar())

function aplicarFiltros(valores) {
  filtros.value = valores
  aviso.value = ''
  pagina.value = 0
  cargar()
}

function editar(cliente = null) {
  error.value = ''
  aviso.value = ''
  editor.value = { cliente }
}

function confirmarEliminacion(cliente) {
  error.value = ''
  aviso.value = ''
  eliminando.value = cliente
}

function mensajeError(causa, mensaje) {
  if (causa.code === '42501' || causa.code === 'PGRST116') {
    return 'La operación no se aplicó. Revisa tus permisos o si el registro sigue disponible.'
  }
  if (causa.code === '23505') return 'Ya existe un cliente con uno de esos datos.'
  if (causa.code === '23503') {
    return eliminando.value
      ? 'Este cliente está asociado a otros registros y no se puede eliminar.'
      : 'La ciudad o el proveedor seleccionado ya no está disponible.'
  }
  return mensaje
}

async function guardar(valores) {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  const id = editor.value.cliente?.id_cliente
  try {
    await guardarCliente(id, valores)
    editor.value = null
    aviso.value = id == null ? 'Cliente creado.' : 'Cliente actualizado.'
    await cargar()
  } catch (causa) {
    error.value = mensajeError(causa, 'No pudimos guardar el cliente.')
  } finally {
    ocupado.value = false
  }
}

async function eliminar() {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  try {
    await eliminarCliente(eliminando.value.id_cliente)
    eliminando.value = null
    aviso.value = 'Cliente eliminado.'
    await cargar()
  } catch (causa) {
    error.value = mensajeError(causa, 'No pudimos eliminar el cliente.')
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <RegistrySection title="Clientes" description="Directorio de personas y empresas atendidas por el bufete.">
    <div class="directorio">
      <header class="barra">
        <h2>Directorio de clientes</h2>
        <button class="primary" type="button" :disabled="cargando || Boolean(errorCarga)" @click="editar()">Nuevo cliente</button>
      </header>

      <FiltrosClientes :ocupado="cargando" @aplicar="aplicarFiltros" />

      <FormularioCliente v-if="editor" :cliente="editor.cliente" :ocupado="ocupado" :error="error"
        @guardar="guardar" @cancelar="editor = null" />
      <ModalEliminarCatalogo v-if="eliminando" :description="eliminando.NombreCompleto" singular="cliente"
        origen="del directorio" :busy="ocupado" :error="error" @confirm="eliminar" @cancel="eliminando = null" />

      <p v-if="aviso" role="status">{{ aviso }}</p>
      <p v-if="cargando" role="status">Cargando clientes…</p>
      <div v-else-if="errorCarga">
        <p class="error" role="alert">{{ errorCarga }}</p>
        <button type="button" @click="cargar()">Reintentar</button>
      </div>
      <p v-else-if="!clientes.length">{{ Object.values(filtros).some(valor => valor.trim()) ? 'No hay clientes que coincidan con los filtros.' : 'No hay clientes disponibles.' }}</p>
      <template v-else>
        <div class="tabla" tabindex="0" role="region" aria-label="Directorio de clientes">
          <table aria-label="Clientes">
            <thead>
              <tr><th scope="col">Nombre</th><th scope="col">DNI</th><th scope="col">Teléfono</th><th scope="col">Ciudad</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody>
              <tr v-for="cliente in clientes" :key="cliente.id_cliente">
                <th scope="row">{{ cliente.NombreCompleto }}</th>
                <td>{{ cliente.DNI }}</td>
                <td>{{ cliente.Telefono || '—' }}</td>
                <td>{{ cliente.ciudad?.Descripcion || '—' }}</td>
                <td>
                  <div class="acciones">
                    <button type="button" :aria-label="'Editar ' + cliente.NombreCompleto" @click="editar(cliente)">Editar</button>
                    <button class="borrar" type="button" :aria-label="'Eliminar ' + cliente.NombreCompleto"
                      @click="confirmarEliminacion(cliente)">Eliminar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <nav v-if="pagina > 0 || haySiguiente" class="acciones" aria-label="Páginas de clientes">
          <button type="button" :disabled="pagina === 0" @click="cargar(pagina - 1)">Anterior</button>
          <span>Página {{ pagina + 1 }}</span>
          <button type="button" :disabled="!haySiguiente" @click="cargar(pagina + 1)">Siguiente</button>
        </nav>
      </template>
    </div>
  </RegistrySection>
</template>

<style scoped>
.directorio { display: grid; gap: 1rem; }
.barra, .acciones { display: flex; align-items: center; flex-wrap: wrap; gap: .65rem; }
.barra { justify-content: space-between; }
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
