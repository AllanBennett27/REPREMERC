<script setup>
import Catalogo from '../components/catalogos/Catalogo.vue'
import { tiposSeguimiento } from '../services/tiposSeguimiento'
</script>

<template>
  <Catalogo titulo="Tipos de Seguimiento" descripcion="Categorías para registrar el seguimiento de las demandas."
    singular="tipo de seguimiento" plural="tipos de seguimiento" clave="id_tipo_seguimiento"
    :operaciones="tiposSeguimiento" />
</template>
