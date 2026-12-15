import { readFile, writeFile } from 'node:fs/promises'
import { relative, sep } from 'node:path'

const reporte = new URL('../../../coverage/coverage-summary.json', import.meta.url)
const resumen = JSON.parse(await readFile(reporte, 'utf8'))
const portable = Object.fromEntries(Object.entries(resumen).map(([archivo, datos]) => [
  archivo === 'total' ? archivo : relative('..', archivo).split(sep).join('/'),
  datos,
]))
await writeFile(reporte, JSON.stringify(portable, null, 2) + '\n')
