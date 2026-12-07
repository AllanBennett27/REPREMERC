export function prepararFiltrosSeguimiento(datos) {
  const minimo = datos.minimo.trim().replace(',', '.')
  const maximo = datos.maximo.trim().replace(',', '.')
  const formato = /^-?\d{1,13}(\.\d{1,2})?$/

  if ([minimo, maximo].some(valor => valor && !formato.test(valor))) {
    return { error: 'Escribe una cuantía válida con hasta dos decimales.' }
  }
  if (minimo && maximo && Number(minimo) > Number(maximo)) {
    return { error: 'La cuantía mínima debe ser menor o igual a la máxima.' }
  }

  return { error: '', filtros: { cliente: datos.cliente.trim(), minimo, maximo } }
}
