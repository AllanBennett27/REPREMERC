<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ record: Object, singular: String, busy: Boolean, error: String })
const emit = defineEmits(['save', 'cancel'])
const dialog = ref(null)
const cancelDialog = ref(null)
const description = ref(props.record?.Descripcion ?? '')
const invalid = ref(false)

onMounted(() => dialog.value.showModal())
onBeforeUnmount(() => {
  cancelDialog.value?.close()
  dialog.value?.close()
})

function submit() {
  const value = description.value.trim()
  invalid.value = !value || value.length > 150
  if (!invalid.value) emit('save', value)
}

function cancel() {
  if (!props.busy) cancelDialog.value.showModal()
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="claim-editor-title" @cancel.prevent="cancel">
    <form class="editor" @submit.prevent="submit">
      <header class="editor-header">
        <h2 id="claim-editor-title">{{ record ? 'Editar ' : 'Nuevo ' }}{{ singular }}</h2>
        <button class="close" type="button" aria-label="Cerrar" :disabled="busy" @click="cancel">×</button>
      </header>
      <div class="editor-body">
        <label for="claim-description">Descripción</label>
        <input id="claim-description" v-model="description" class="access-input"
          required maxlength="150" autofocus :disabled="busy" @input="invalid = false" />
        <p v-if="invalid" class="error" role="alert">Escribe una descripción de hasta 150 caracteres.</p>
        <p v-else-if="error" class="error" role="alert">{{ error }}</p>
      </div>
      <footer class="actions">
        <button class="cancel" type="button" :disabled="busy" @click="cancel">Cancelar</button>
        <button class="primary" type="submit" :disabled="busy">{{ busy ? 'Guardando…' : 'Guardar' }}</button>
      </footer>
    </form>
  </dialog>

  <dialog ref="cancelDialog" aria-labelledby="claim-cancel-title"
    aria-describedby="claim-cancel-description">
    <header class="editor-header">
      <h2 id="claim-cancel-title">¿Salir sin guardar?</h2>
    </header>
    <div class="editor-body">
      <p id="claim-cancel-description">Los cambios del formulario se perderán.</p>
    </div>
    <footer class="actions">
      <button class="cancel" type="button" autofocus @click="cancelDialog.close()">Seguir editando</button>
      <button class="primary" type="button" @click="emit('cancel')">Salir sin guardar</button>
    </footer>
  </dialog>
</template>

<style scoped src="./modalCatalogo.css"></style>
<style scoped>label { font-weight: 650; }</style>

