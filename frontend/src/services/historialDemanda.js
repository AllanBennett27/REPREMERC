import { supabase } from '../lib/supabase'

const porPagina = 30

export async function listarHistorialDemanda(id, pagina) {
  if (!supabase) throw new Error('Configura Supabase para consultar el historial.')
  const inicio = pagina * porPagina
  const { data, error } = await supabase.from('HistorialDemanda')
    .select('id_historial_demanda,Fecha,Comentario').eq('id_seguimiento_demanda', id)
    .order('Fecha', { ascending: false }).order('id_historial_demanda', { ascending: false })
    .range(inicio, inicio + porPagina)
  if (error) throw error
  return { comentarios: data.slice(0, porPagina), haySiguiente: data.length > porPagina }
}

export async function registrarComentario(id, estadoAnterior, estado, comentario) {
  if (!supabase) throw new Error('Configura Supabase para registrar comentarios.')
  const { error } = await supabase.rpc('registrar_comentario_demanda', {
    p_seguimiento: id,
    p_estado_anterior: estadoAnterior,
    p_estado: estado,
    p_comentario: comentario,
  })
  if (error) throw error
}
