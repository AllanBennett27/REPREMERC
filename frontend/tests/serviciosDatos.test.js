import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { beforeEach, test } from 'node:test'
import { createClient } from '@supabase/supabase-js'

const peticiones = []
const respuestas = []
const cliente = createClient('https://repremerc.example.test', 'clave-de-prueba', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: {
    fetch: async (url, opciones) => {
      peticiones.push({ url: new URL(url), metodo: opciones.method, cuerpo: opciones.body && JSON.parse(opciones.body) })
      const respuesta = respuestas.shift()
      assert.ok(respuesta, 'La prueba debe preparar una respuesta para cada solicitud')
      return Response.json(respuesta.datos, { status: respuesta.estado ?? 200 })
    },
  },
})

const claveCliente = Symbol.for('repremerc.supabase.pruebas')
globalThis[claveCliente] = cliente

// Los servicios se ejecutan en Node con el mismo cliente Supabase, apuntando a respuestas locales.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '../lib/supabase') {
      return nextResolve('data:text/javascript,export const supabase = globalThis[Symbol.for("repremerc.supabase.pruebas")]')
    }
    if (specifier.startsWith('./') && !specifier.endsWith('.js') && context.parentURL?.includes('/src/services/')) {
      return nextResolve(specifier + '.js', context)
    }
    return nextResolve(specifier, context)
  },
})

const clientes = await import('../src/services/clientes.js')
const seguimientos = await import('../src/services/seguimientoDemanda.js')
const historial = await import('../src/services/historialDemanda.js')
const { proveedores } = await import('../src/services/proveedores.js')

beforeEach(() => {
  peticiones.length = 0
  respuestas.length = 0
})

function responder(...datos) {
  respuestas.push(...datos.map(item => ({ datos: item })))
}

function rechazo(codigo) {
  respuestas.push({ estado: 403, datos: { code: codigo, message: 'Acceso denegado' } })
}

test('pagina y combina filtros de nombre y ciudad del directorio', async () => {
  responder(Array.from({ length: 51 }, (_, indice) => ({ id_cliente: indice + 1 })))
  const pagina = await clientes.listarClientes(2, { NombreCompleto: ' Ana ', 'ciudad.Descripcion': 'Tegucigalpa' })
  const parametros = peticiones[0].url.searchParams
  assert.equal(parametros.get('offset'), '100')
  assert.equal(parametros.get('limit'), '51')
  assert.match(parametros.get('select'), /ciudad:Ciudades!inner/)
  assert.equal(parametros.get('NombreCompleto'), 'ilike.%Ana%')
  assert.equal(parametros.get('ciudad.Descripcion'), 'ilike.%Tegucigalpa%')
  assert.equal(pagina.registros.length, 50)
  assert.equal(pagina.haySiguiente, true)
})

test('carga todas las ciudades aunque haya más de un lote', async () => {
  responder(Array.from({ length: 100 }, (_, indice) => ({ id_ciudad: indice + 1 })), [{ id_ciudad: 101 }], [])
  assert.equal((await clientes.listarCiudades()).length, 101)
  assert.equal(peticiones[1].url.searchParams.get('offset'), '100')
  assert.deepEqual(await clientes.listarProveedores(), [])
  assert.match(peticiones[2].url.pathname, /\/Proveedores$/)
})

test('crea, edita y elimina un cliente usando su identificador', async () => {
  responder({ id_cliente: 5 }, { id_cliente: 5 }, { id_cliente: 5 })
  const valores = { NombreCompleto: 'Ana', id_ciudad: 7 }
  await clientes.guardarCliente(null, valores)
  await clientes.guardarCliente(5, valores)
  await clientes.eliminarCliente(5)
  assert.deepEqual(peticiones.map(p => p.metodo), ['POST', 'PATCH', 'DELETE'])
  assert.deepEqual(peticiones[0].cuerpo, valores)
  assert(peticiones.slice(1).every(p => p.url.searchParams.get('id_cliente') === 'eq.5'))
})

test('propaga un error de permisos del directorio', async () => {
  rechazo('42501')
  await assert.rejects(clientes.listarClientes(0), { code: '42501' })
})

test('el servicio de catálogos usa la tabla y la llave de proveedores', async () => {
  const proveedor = { id_proveedor: 8, Descripcion: 'Proveedor de prueba' }
  responder([proveedor], proveedor, proveedor, proveedor)
  assert.deepEqual(await proveedores.listar(), [proveedor])
  assert.deepEqual(await proveedores.guardar(null, proveedor.Descripcion), proveedor)
  await proveedores.guardar(8, proveedor.Descripcion)
  await proveedores.eliminar(8)
  assert(peticiones.every(p => p.url.pathname.endsWith('/Proveedores')))
  assert.deepEqual(peticiones.map(p => p.metodo), ['GET', 'POST', 'PATCH', 'DELETE'])
  assert.equal(peticiones[3].url.searchParams.get('id_proveedor'), 'eq.8')
})

test('busca clientes por DNI y filtra seguimientos por nombre y cuantía', async () => {
  responder([{ id_cliente: 2 }], [])
  assert.deepEqual(await seguimientos.buscarClientes('0801', new AbortController().signal), [{ id_cliente: 2 }])
  assert.equal(peticiones[0].url.searchParams.get('DNI'), 'ilike.%0801%')
  const pagina = await seguimientos.listarSeguimientos(0, { cliente: 'Ana', minimo: '0', maximo: '100' })
  const filtros = peticiones[1].url.searchParams
  assert.match(filtros.get('select'), /Clientes!inner/)
  assert.equal(filtros.get('cliente.NombreCompleto'), 'ilike.%Ana%')
  assert.deepEqual(filtros.getAll('cliente.Cuantia'), ['gte.0', 'lte.100'])
  assert.deepEqual(pagina, { registros: [], haySiguiente: false })
})

test('consulta los catálogos requeridos al registrar un seguimiento', async () => {
  responder([{ id_tipo_juzgado: 1 }], [{ id_tipo_demanda: 2 }], [{ id_tipo_seguimiento: 3 }])
  const catalogos = await seguimientos.cargarCatalogos()
  assert.deepEqual(catalogos, {
    juzgados: [{ id_tipo_juzgado: 1 }], demandas: [{ id_tipo_demanda: 2 }], seguimientos: [{ id_tipo_seguimiento: 3 }],
  })
})

test('lee, crea, actualiza y elimina seguimientos por su llave', async () => {
  const registro = { id_seguimiento_demanda: 9, Expediente: 'EXP-1' }
  responder(registro, registro, registro, registro)
  assert.deepEqual(await seguimientos.obtenerSeguimiento(9), registro)
  await seguimientos.guardarSeguimiento(null, { Expediente: 'EXP-1' })
  await seguimientos.guardarSeguimiento(9, { Expediente: 'EXP-2' })
  await seguimientos.eliminarSeguimiento(9)
  assert.deepEqual(peticiones.map(p => p.metodo), ['GET', 'POST', 'PATCH', 'DELETE'])
  assert.equal(peticiones[2].url.searchParams.get('id_seguimiento_demanda'), 'eq.9')
})

test('pagina los comentarios y registra estado y comentario mediante la RPC', async () => {
  responder([{ id_historial_demanda: 2 }], null)
  assert.deepEqual(await historial.listarHistorialDemanda(9, 1), {
    comentarios: [{ id_historial_demanda: 2 }], haySiguiente: false,
  })
  assert.equal(peticiones[0].url.searchParams.get('offset'), '30')
  await historial.registrarComentario(9, 1, 2, 'Se admitió la demanda.')
  assert.match(peticiones[1].url.pathname, /\/rpc\/registrar_comentario_demanda$/)
  assert.deepEqual(peticiones[1].cuerpo, { p_seguimiento: 9, p_estado_anterior: 1, p_estado: 2, p_comentario: 'Se admitió la demanda.' })
})
