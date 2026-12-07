import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepararFiltrosSeguimiento } from '../src/lib/prepararFiltrosSeguimiento.js'

test('normaliza la coma decimal y los espacios en los filtros', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '  Ana López ', minimo: ' 10,50 ', maximo: ' 100 ' })

  assert.deepEqual(resultado, { error: '', filtros: { cliente: 'Ana López', minimo: '10.50', maximo: '100' } })
})

test('permite aplicar el filtro sin valores', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '', minimo: '', maximo: '' })

  assert.deepEqual(resultado, { error: '', filtros: { cliente: '', minimo: '', maximo: '' } })
})

test('conserva cero como cuantía mínima cuando la máxima está vacía', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '0801', minimo: '0', maximo: '' })

  assert.deepEqual(resultado, { error: '', filtros: { cliente: '0801', minimo: '0', maximo: '' } })
})

test('rechaza una cuantía con más de dos decimales', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '', minimo: '10,555', maximo: '20' })

  assert.deepEqual(resultado, { error: 'Escribe una cuantía válida con hasta dos decimales.' })
})

test('rechaza una cuantía mínima positiva cuando la máxima es cero', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '', minimo: '0.01', maximo: '0' })

  assert.deepEqual(resultado, { error: 'La cuantía mínima debe ser menor o igual a la máxima.' })
})

test('acepta una cuantía mínima igual a la máxima', () => {
  const resultado = prepararFiltrosSeguimiento({ cliente: '', minimo: '50', maximo: '50.00' })

  assert.deepEqual(resultado, { error: '', filtros: { cliente: '', minimo: '50', maximo: '50.00' } })
})
