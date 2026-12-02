import { supabase } from '../lib/supabase'

export function crearServicioCatalogo(nombreTabla, clave) {
  const columnas = clave + ', Descripcion'

  function tabla() {
    if (!supabase) throw new Error('Configura Supabase para utilizar este catálogo.')
    return supabase.from(nombreTabla)
  }

  return {
    async listar() {
      const { data, error } = await tabla().select(columnas).order('Descripcion').order(clave)
      if (error) throw error
      return data
    },

    async guardar(id, descripcion) {
      const valores = { Descripcion: descripcion }
      const consulta = id == null
        ? tabla().insert(valores)
        : tabla().update(valores).eq(clave, id)
      const { data, error } = await consulta.select(columnas).single()
      if (error) throw error
      return data
    },

    async eliminar(id) {
      const { error } = await tabla().delete().eq(clave, id).select(clave).single()
      if (error) throw error
    },
  }
}
