<script setup>
import { ref } from 'vue'

defineProps({ sections: Array, activePath: String })

const abierto = ref(false)
const botonMenu = ref(null)

function cerrarMenu() {
  if (!abierto.value) return
  abierto.value = false
  botonMenu.value?.focus()
}
</script>

<template>
  <aside class="sidebar" @keydown.esc="cerrarMenu">
    <div class="encabezado">
      <div class="brand"><span class="monogram" aria-hidden="true">R</span> REPREMERC</div>
      <button ref="botonMenu" class="boton-menu" type="button" aria-controls="navegacion-principal"
        :aria-expanded="abierto" @click="abierto = !abierto">
        <span aria-hidden="true">{{ abierto ? '×' : '☰' }}</span> {{ abierto ? 'Cerrar' : 'Menú' }}
      </button>
    </div>
    <nav id="navegacion-principal" :class="{ abierto }" aria-label="Principal">
      <a v-for="section in sections" :key="section.path" :href="section.path"
        :aria-current="section.path === activePath ? 'page' : undefined" @click="cerrarMenu">
        <span aria-hidden="true">{{ section.icon }}</span>{{ section.label }}
      </a>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar { background: var(--ink); color: #fffaf0; padding: 1.75rem 1.3rem; }
.boton-menu { display: none; }
.sidebar nav { display: flex; flex-direction: column; gap: .35rem; margin-top: 2.5rem; }
.sidebar a {
  display: flex;
  align-items: center;
  gap: .65rem;
  text-decoration: none;
  color: inherit;
  padding: .85rem;
  border-left: 3px solid transparent;
  border-radius: .25rem;
}
.sidebar a:hover, .sidebar a[aria-current="page"] { background: #263a51; }
.sidebar a[aria-current="page"] { border-left-color: var(--gold); }
.sidebar a span { color: #ebc88d; }

@media (max-width: 800px) {
  .sidebar { padding: .65rem 1rem; }
  .encabezado { display: flex; align-items: center; justify-content: space-between; gap: .65rem; }
  .encabezado .brand { gap: .6rem; font-size: .8rem; }
  .encabezado .monogram { flex-basis: 2.25rem; height: 2.25rem; font-size: 1.4rem; }
  .boton-menu {
    display: inline-flex;
    align-items: center;
    gap: .45rem;
    min-height: 44px;
    padding: .45rem .65rem;
    border: 1px solid #5b6b7d;
    border-radius: .4rem;
    background: #263a51;
    color: inherit;
    white-space: nowrap;
  }
  .boton-menu span { color: #ebc88d; }
  .sidebar nav { display: none; margin-top: .65rem; }
  .sidebar nav.abierto { display: flex; }
  .sidebar a { min-height: 44px; padding: .5rem .65rem; }
}
</style>
