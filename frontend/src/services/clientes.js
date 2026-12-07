import { supabase } from '../lib/supabase'

const columnas = 'id_cliente,codigo_cliente,DNI,NombreCompleto,Telefono,Direccion,Cuantia,id_proveedor,id_ciudad'
const camposFiltrables = ['NombreCompleto', 'DNI', 'Telefono', 'codigo_cliente', 'ciudad.Descripcion']
const clientesPorPagina = 50

function tabla(nombre) {
  if (!supabase) throw new Error('Configura Supabase para utilizar el directorio.')
  return supabase.from(nombre)
}

export async function listarClientes(pagina, filtros = {}) {
  const inicio = pagina * clientesPorPagina
  const union = filtros['ciudad.Descripcion']?.trim() ? '!inner' : ''
  let consulta = tabla('Clientes').select(columnas + ',ciudad:Ciudades' + union + '(Descripcion)')
  for (const campo of camposFiltrables) {
    const valor = filtros[campo]?.trim()
    if (valor) {
      const literal = valor.replace(/[\\%_]/g, caracter => '\\' + caracter)
      consulta = consulta.ilike(campo, '%' + literal + '%')
    }
  }
  const { data, error } = await consulta.order('NombreCompleto').order('id_cliente')
    .range(inicio, inicio + clientesPorPagina)
  if (error) throw error
  return { registros: data.slice(0, clientesPorPagina), haySiguiente: data.length > clientesPorPagina }
}

export async function guardarCliente(id, valores) {
  const consulta = id == null
    ? tabla('Clientes').insert(valores)
    : tabla('Clientes').update(valores).eq('id_cliente', id)
  const { error } = await consulta.select('id_cliente').single()
  if (error) throw error
}

export async function eliminarCliente(id) {
  const { error } = await tabla('Clientes').delete().eq('id_cliente', id).select('id_cliente').single()
  if (error) throw error
}

async function listarOpciones(nombre, columnas, clave) {
  const opciones = []
  const lote = 100
  for (let inicio = 0; ; inicio += lote) {
    const { data, error } = await tabla(nombre).select(columnas)
      .order('Descripcion').order(clave).range(inicio, inicio + lote - 1)
    if (error) throw error
    opciones.push(...data)
    if (data.length < lote) return opciones
  }
}

export function listarCiudades() {
  return listarOpciones('Ciudades', 'id_ciudad,Descripcion,departamento:Departamentos(Descripcion)', 'id_ciudad')
}

export function listarProveedores() {
  return listarOpciones('Proveedores', 'id_proveedor,Descripcion', 'id_proveedor')
}
