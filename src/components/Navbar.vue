<template>
  <div class="sticky top-0 z-10 bg-transparent">
    <div class="max-w-6xl mx-auto px-4 lg:px-6 py-5 flex items-center justify-between">
      <img class="h-8" src="https://raw.githubusercontent.com/PokeAPI/media/master/logo/pokeapi_256.png" alt="pokemon" />
      <div class="flex items-center gap-3">
        <div class="bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-chip flex items-center gap-2">
          <span class="text-sm text-slate-600">{{ caughtCount }} Catch</span>
          <svg viewBox="0 0 100 100" class="w-5 h-5"><circle cx="50" cy="50" r="48" stroke="#111827" stroke-width="4" fill="white"/><path d="M4 50h92" stroke="#111827" stroke-width="8"/><path d="M4 50a46 46 0 0 1 92 0" fill="#ef4444"/><circle cx="50" cy="50" r="14" fill="white" stroke="#111827" stroke-width="6"/><circle cx="50" cy="50" r="6" fill="#e5e7eb"/></svg>
        </div>
        <router-link to="/battle" class="btn btn-error text-white min-h-0 h-10 px-4 normal-case rounded-xl">Battle</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { inject, computed } from "vue";
export default {
  setup() {
    const store = inject("pokemonStore");
    const caughtCount = computed(() => store.caughtCount.value ?? store.caughtCount);
    return { caughtCount };
  },
};
</script>
