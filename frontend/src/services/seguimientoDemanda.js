import { supabase } from '../lib/supabase'
import { tiposJuzgado } from './tiposJuzgado'
import { tiposDemanda } from './claimTypes'
import { tiposSeguimiento } from './tiposSeguimiento'

const clave = 'id_seguimiento_demanda'
const columnas = 'id_seguimiento_demanda,id_cliente,id_tipo_juzgado,id_tipo_demanda,id_tipo_seguimiento,Expediente,Juez,FechaPresentacion'
const relaciones = '(NombreCompleto,DNI,Cuantia),juzgado:TipoJuzgado(Descripcion),demanda:TipoDemanda(Descripcion),seguimiento:TipoSeguimiento(Descripcion)'
const porPagina = 50

function tabla(nombre = 'SeguimientoDemanda') {
  if (!supabase) throw new Error('Configura Supabase para utilizar el seguimiento.')
  return supabase.from(nombre)
}

function filtroCliente(texto) {
  const campo = /^[\d\s-]+$/.test(texto) ? 'DNI' : 'NombreCompleto'
  const literal = texto.replace(/[\\%_]/g, caracter => '\\' + caracter)
  return [campo, '%' + literal + '%']
}

export async function buscarClientes(texto, signal) {
  const [campo, patron] = filtroCliente(texto)
  const { data, error } = await tabla('Clientes').select('id_cliente,NombreCompleto,DNI')
    .ilike(campo, patron).order('NombreCompleto').order('id_cliente').limit(20).abortSignal(signal)
  if (error) throw error
  return data
}

export async function listarSeguimientos(pagina, { cliente = '', minimo = '', maximo = '' } = {}) {
  const inicio = pagina * porPagina
  const union = cliente || minimo || maximo ? '!inner' : ''
  let consulta = tabla().select(columnas + ',cliente:Clientes' + union + relaciones)
  if (cliente) {
    const [campo, patron] = filtroCliente(cliente)
    consulta = consulta.ilike('cliente.' + campo, patron)
  }
  if (minimo) consulta = consulta.gte('cliente.Cuantia', minimo)
  if (maximo) consulta = consulta.lte('cliente.Cuantia', maximo)
  const { data, error } = await consulta.order('FechaPresentacion', { ascending: false })
    .order(clave, { ascending: false }).range(inicio, inicio + porPagina)
  if (error) throw error
  return { registros: data.slice(0, porPagina), haySiguiente: data.length > porPagina }
}

export async function obtenerSeguimiento(id) {
  const { data, error } = await tabla().select(columnas + ',cliente:Clientes' + relaciones).eq(clave, id).single()
  if (error) throw error
  return data
}

export async function cargarCatalogos() {
  const [juzgados, demandas, seguimientos] = await Promise.all([
    tiposJuzgado.listar(), tiposDemanda.listar(), tiposSeguimiento.listar(),
  ])
  return { juzgados, demandas, seguimientos }
}

export async function guardarSeguimiento(id, valores) {
  const consulta = id == null ? tabla().insert(valores) : tabla().update(valores).eq(clave, id)
  const { error } = await consulta.select(clave).single()
  if (error) throw error
}

export async function eliminarSeguimiento(id) {
  const { error } = await tabla().delete().eq(clave, id).select(clave).single()
  if (error) throw error
}
