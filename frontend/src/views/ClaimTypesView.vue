<script setup>
import Catalogo from '../components/catalogos/Catalogo.vue'
import { tiposDemanda } from '../services/claimTypes'
</script>

<template>
  <Catalogo titulo="Tipos de Demanda" descripcion="Catálogo de tipos de demandas que se pueden asociar a los expedientes."
    singular="tipo de demanda" plural="tipos de demandas" clave="id_tipo_demanda" :operaciones="tiposDemanda" />
</template>
