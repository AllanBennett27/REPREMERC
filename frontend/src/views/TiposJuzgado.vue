<script setup>
import Catalogo from '../components/catalogos/Catalogo.vue'
import { tiposJuzgado } from '../services/tiposJuzgado'
</script>

<template>
  <Catalogo titulo="Tipos de Juzgados" descripcion="Catálogo de categorías de juzgados para clasificar los expedientes."
    singular="tipo de juzgado" plural="tipos de juzgado" clave="id_tipo_juzgado" :operaciones="tiposJuzgado" />
</template>
