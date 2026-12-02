<script setup>
import Catalogo from '../components/catalogos/Catalogo.vue'
import { proveedores } from '../services/proveedores'
</script>

<template>
  <Catalogo titulo="Proveedores" descripcion="Directorio de empresas y profesionales que prestan servicios al bufete."
    singular="proveedor" plural="proveedores" clave="id_proveedor" texto-nuevo="Nuevo proveedor"
    :operaciones="proveedores" />
</template>
