<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";
import Navbar from "../components/Navbar.vue";

const router = useRouter();
const store = usePokemonStore();

const searchQuery = ref("");
const groups = computed(() => store.keepGroups.value ?? store.keepGroups);
const count = computed(() => store.caughtCount.value ?? store.caughtCount);

// Kanto total species benchmark = 151
const completionPercentage = computed(() => Math.round((count.value / 151) * 100));

const filteredGroups = computed(() => {
  if (!searchQuery.value.trim()) return groups.value;
  const q = searchQuery.value.toLowerCase().trim();
  return groups.value.filter(g => 
    g.name.toLowerCase().includes(q) || 
    String(g.id).includes(q) ||
    formatId(g.id).includes(q)
  );
});

function goDetail(id) {
  router.push({ name: "Detail", params: { id } });
}

function confirmRemove(id, name) {
  if (confirm(`Hapus semua ${name} dari koleksi Pokédex?`)) {
    store.removeGroup(id);
  }
}
</script>

<template>
  <div class="min-h-screen pb-16">
    <Navbar />

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
      
      <!-- HERO DASHBOARD BANNER -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 mb-8 border border-white/10 relative overflow-hidden shadow-2xl">
        <div class="absolute -top-32 -left-32 w-80 h-80 bg-amber-500/20 rounded-full blur-[100px] pointer-events-none"></div>

        <div class="relative z-10 grid md:grid-cols-12 gap-6 items-center">
          <div class="md:col-span-7">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold mb-3">
              <span>🎒 MY POKÉDEX VAULT</span>
            </div>

            <h1 class="font-display text-3xl sm:text-4xl font-black text-white">
              My Pokémon Collection
            </h1>
            <p class="mt-2 text-slate-300 text-sm">
              Semua spesies Pokémon yang berhasil kamu tangkap tersimpan aman di sini.
            </p>
          </div>

          <!-- PROGRESS COMPLETION CIRCLE / STAT -->
          <div class="md:col-span-5 flex flex-col items-center md:items-end">
            <div class="glass-card rounded-2xl p-5 border border-white/10 text-center w-full max-w-xs">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Gen I Completion</span>
              <div class="flex items-center justify-center gap-3">
                <span class="font-display font-black text-3xl text-amber-400">{{ count }} / 151</span>
                <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-extrabold border border-emerald-500/30">
                  {{ completionPercentage }}%
                </span>
              </div>

              <!-- Completion Progress Bar -->
              <div class="w-full h-2 rounded-full bg-slate-900 overflow-hidden mt-3 p-0.5 border border-white/5">
                <div 
                  class="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 transition-all duration-500"
                  :style="{ width: `${Math.min(100, completionPercentage)}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SEARCH BAR -->
      <div v-if="groups.length > 0" class="mb-6 relative">
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Filter caught collection..." 
          class="w-full pl-4 pr-4 py-3 rounded-2xl glass-input text-sm font-medium"
        />
      </div>

      <!-- EMPTY STATE -->
      <div 
        v-if="groups.length === 0" 
        class="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto my-12"
      >
        <img src="/assets/pokecatch.png" class="w-20 h-20 mx-auto opacity-30 grayscale" alt="" />
        <h3 class="mt-4 text-2xl font-display font-bold text-white">Vault is Empty</h3>
        <p class="mt-2 text-sm text-slate-400">Kamu belum menangkap Pokémon apapun. Mulai petualanganmu sekarang!</p>
        <button 
          @click="router.push('/')"
          class="mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20"
        >
          Explore & Catch Pokémon
        </button>
      </div>

      <!-- GRID CARDS -->
      <ul v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        <li
          v-for="g in filteredGroups"
          :key="g.id"
          @click="goDetail(g.id)"
          class="group relative overflow-hidden rounded-2p glass-card p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border border-white/10"
        >
          <!-- Watermark Pokeball Graphic -->
          <img
            src="/assets/poke-shadow.png"
            alt=""
            aria-hidden="true"
            class="pointer-events-none absolute -right-6 -bottom-6 w-40 opacity-10 group-hover:opacity-20 group-hover:rotate-45 transition duration-500"
          />

          <!-- Remove Button -->
          <button
            @click.stop="confirmRemove(g.id, g.name)"
            class="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-900/80 hover:bg-rose-500 text-slate-400 hover:text-white border border-white/10 flex items-center justify-center text-xs font-bold transition"
            title="Release from Vault"
          >
            ✕
          </button>

          <div class="flex items-center gap-5">
            <div class="relative shrink-0 flex items-center justify-center w-24 h-24 rounded-2xl bg-slate-900/50 border border-white/5 group-hover:border-white/20 transition">
              <img
                :src="g.image"
                :alt="g.name"
                class="w-20 h-20 object-contain drop-shadow-md group-hover:scale-110 transition duration-300"
              />
            </div>

            <div class="min-w-0 flex-1">
              <span class="font-mono text-xs font-extrabold tracking-widest text-slate-400">
                #{{ formatId(g.id) }}
              </span>

              <h3 class="font-display text-2xl font-extrabold text-white capitalize truncate group-hover:text-amber-400 transition">
                {{ g.name }}
              </h3>

              <div class="mt-2 flex items-center gap-2">
                <span class="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  <span>Caught</span>
                </span>
              </div>
            </div>
          </div>
        </li>
      </ul>

    </main>
  </div>
</template>
