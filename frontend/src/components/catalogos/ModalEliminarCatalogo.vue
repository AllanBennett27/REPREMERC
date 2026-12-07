<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ description: String, singular: String, busy: Boolean, error: String, origen: { type: String, default: 'del catálogo' } })
const emit = defineEmits(['confirm', 'cancel'])
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
onBeforeUnmount(() => dialog.value?.close())

function cancel() {
  if (!props.busy) emit('cancel')
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="claim-delete-title"
    aria-describedby="claim-delete-description" @cancel.prevent="cancel">
    <header class="editor-header">
      <h2 id="claim-delete-title">Eliminar {{ singular }}</h2>
      <button class="close" type="button" aria-label="Cerrar" :disabled="busy" @click="cancel">×</button>
    </header>
    <div class="editor-body">
      <p id="claim-delete-description">¿Quieres eliminar «{{ description }}» {{ origen }}?</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </div>
    <footer class="actions">
      <button class="cancel" type="button" autofocus :disabled="busy" @click="cancel">Cancelar</button>
      <button class="danger" type="button" :disabled="busy" @click="emit('confirm')">
        {{ busy ? 'Eliminando…' : 'Confirmar eliminación' }}
      </button>
    </footer>
  </dialog>
</template>

<style scoped src="./modalCatalogo.css"></style>
<style scoped>
.editor-body { overflow-wrap: anywhere; }
.danger { border: 1px solid #9a3030; color: white; background: #9a3030; font-weight: 650; }
.danger:hover:enabled { background: #7e2222; }
</style>
