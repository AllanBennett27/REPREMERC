<script setup>
defineProps({ accesos: { type: Array, required: true } })
</script>

<template>
  <div class="dashboard-heading">
    <div class="gold-rule"></div>
    <h1>Panel principal</h1>
  </div>

  <ul class="cards" aria-label="Accesos a los módulos">
    <li v-for="acceso in accesos" :key="acceso.path">
      <a class="card" :href="acceso.path" :aria-label="acceso.label">
        <span class="card-top" aria-hidden="true">
          <span class="card-icon">{{ acceso.icon }}</span>
          <span class="card-arrow">→</span>
        </span>
        <h2>{{ acceso.label }}</h2>
        <p>{{ acceso.description }}</p>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.dashboard-heading .gold-rule { margin-bottom: 1rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}
.card {
  display: block;
  box-sizing: border-box;
  height: 100%;
  padding: 1.4rem;
  border: 1px solid var(--line);
  border-radius: .6rem;
  background: #fff;
  color: inherit;
  text-decoration: none;
}
.card:hover, .card:focus-visible { border-color: var(--gold); background: #fffdf8; }
.card-top { display: flex; align-items: center; justify-content: space-between; }
.card-icon { display: inline-grid; place-items: center; width: 2.4rem; height: 2.4rem; background: #eee6d7; color: #684917; border-radius: .35rem; font-size: 1.35rem; }
.card-arrow { color: #684917; font-size: 1.25rem; }
.card h2 { margin: .9rem 0 .45rem; }
.card p { margin: 0; color: var(--muted); line-height: 1.55; }
</style>
