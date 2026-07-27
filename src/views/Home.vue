<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";
import Navbar from "../components/Navbar.vue";

const router = useRouter();
const store = usePokemonStore();

// Local UI state
const searchQuery = ref("");
const selectedType = ref("all");
const sortBy = ref("id");

const pokemonTypes = [
  "all", "normal", "fire", "water", "grass", "electric", "ice", 
  "fighting", "poison", "ground", "flying", "psychic", "bug", 
  "rock", "ghost", "dragon", "steel", "fairy"
];

onMounted(() => {
  if (store.state.list.length === 0) store.loadList();
});

function goDetail(id) {
  router.push({ name: "Detail", params: { id } });
}

// Filtered & Sorted list computed
const filteredList = computed(() => {
  let list = store.state.list || [];

  // Search filter
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) || 
      String(p.id).includes(q) ||
      formatId(p.id).includes(q)
    );
  }

  // Sort
  if (sortBy.value === "name") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy.value === "id") {
    list = [...list].sort((a, b) => a.id - b.id);
  }

  return list;
});

// Color badge per type helper
const typeColors = {
  fire: "bg-red-500/20 text-red-400 border-red-500/30",
  water: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  grass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  electric: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  psychic: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  ice: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  dragon: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  dark: "bg-slate-700/40 text-slate-300 border-slate-600/30",
  fairy: "bg-pink-400/20 text-pink-300 border-pink-400/30",
  normal: "bg-slate-400/20 text-slate-300 border-slate-400/30",
  fighting: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  poison: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  ground: "bg-amber-600/20 text-amber-400 border-amber-600/30",
  rock: "bg-stone-500/20 text-stone-300 border-stone-500/30",
  bug: "bg-lime-500/20 text-lime-400 border-lime-500/30",
  ghost: "bg-violet-600/20 text-violet-300 border-violet-600/30",
  steel: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  flying: "bg-sky-400/20 text-sky-300 border-sky-400/30",
};
</script>

<template>
  <div class="min-h-screen pb-16">
    <!-- Navbar Component -->
    <Navbar />

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- HERO BANNER -->
      <section class="relative my-6 py-10 px-6 sm:px-12 rounded-3xl glass-panel overflow-hidden border border-white/10 shadow-2xl">
        <!-- Background Glow Orbs -->
        <div class="absolute -top-32 -left-32 w-80 h-80 bg-rose-600/25 rounded-full blur-[100px] pointer-events-none"></div>
        <div class="absolute -bottom-32 -right-32 w-80 h-80 bg-yellow-500/20 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div class="relative z-10 max-w-2xl text-left">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/15 mb-4">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span class="text-xs font-bold tracking-wider text-slate-200 uppercase">Live PokéAPI Database</span>
          </div>

          <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-none">
            Gotta Catch <br class="hidden sm:inline" />
            <span class="bg-gradient-to-r from-yellow-400 via-amber-300 to-rose-500 bg-clip-text text-transparent">
              'Em All!
            </span>
          </h1>

          <p class="mt-4 text-slate-300 text-base sm:text-lg leading-relaxed">
            Jelajahi spesies Pokémon dari Kanto Region, pelajari statistik pertarungan, tangkap favoritmu, dan uji ketangkasan di Battle Arena!
          </p>

          <!-- Quick Stats Pills -->
          <div class="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold">
            <div class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10">
              <span class="text-amber-400 text-base">🔴</span>
              <span class="text-slate-300">Caught Species: <strong class="text-white">{{ store.caughtCount }}</strong></span>
            </div>
            <div class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10">
              <span class="text-rose-400 text-base">⚔️</span>
              <span class="text-slate-300">Current Win Streak: <strong class="text-white">{{ store.state.battle?.winStreak || 0 }}</strong></span>
            </div>
          </div>
        </div>

        <!-- Decorative Floating Sprite Hero Artwork -->
        <div class="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none">
          <div class="relative">
            <img src="/assets/poke-shadow.png" class="w-96 opacity-10 animate-spinSlow" alt="" />
            <img 
              src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png" 
              alt="Charizard" 
              class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 object-contain drop-shadow-glow animate-float"
            />
          </div>
        </div>
      </section>

      <!-- SEARCH & FILTER BAR -->
      <section class="my-8 space-y-4">
        <div class="grid gap-4 md:grid-cols-12 items-center">
          
          <!-- Search Input -->
          <div class="md:col-span-7 relative">
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Search Pokémon by name or ID (e.g. Pikachu, 025)..." 
              class="w-full pl-11 pr-4 py-3.5 rounded-2xl glass-input text-sm font-medium transition duration-200 placeholder-slate-500"
            />
            <button 
              v-if="searchQuery" 
              @click="searchQuery = ''"
              class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <!-- Sort Select -->
          <div class="md:col-span-5 flex items-center gap-3">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Sort By:</span>
            <select 
              v-model="sortBy"
              class="w-full py-3.5 px-4 rounded-2xl glass-input text-sm font-semibold transition cursor-pointer"
            >
              <option value="id" class="bg-slate-900 text-white">Index ID (#001 → #151)</option>
              <option value="name" class="bg-slate-900 text-white">Name (A → Z)</option>
            </select>
          </div>
        </div>

        <!-- Filter Types Chips -->
        <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            v-for="t in pokemonTypes"
            :key="t"
            @click="selectedType = t"
            :class="[
              'px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all duration-200 shrink-0 border',
              selectedType === t 
                ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 border-yellow-300 shadow-md shadow-amber-500/20' 
                : 'bg-slate-900/60 text-slate-400 border-white/10 hover:border-white/30 hover:text-white'
            ]"
          >
            {{ t }}
          </button>
        </div>
      </section>

      <!-- INITIAL LOADING STATE -->
      <div 
        v-if="store.state.loadingList && store.state.list.length === 0" 
        class="py-24 text-center flex flex-col items-center justify-center"
      >
        <div class="relative">
          <div class="w-16 h-16 rounded-full border-4 border-rose-500/20 border-t-rose-500 animate-spin"></div>
          <img src="/assets/pokecatch.png" class="w-8 h-8 absolute inset-0 m-auto animate-pulse" alt="" />
        </div>
        <p class="mt-4 font-display font-bold text-slate-300 tracking-wide">Fetching Pokédex Entries...</p>
      </div>

      <!-- NO RESULTS FOUND -->
      <div 
        v-else-if="filteredList.length === 0" 
        class="py-16 text-center glass-panel rounded-3xl p-8 max-w-md mx-auto"
      >
        <img src="/assets/pokecatch.png" class="w-16 h-16 mx-auto opacity-40 grayscale" alt="" />
        <h3 class="mt-4 text-xl font-display font-bold text-white">No Pokémon Found</h3>
        <p class="text-sm text-slate-400 mt-1">Try tweaking your search term or filter settings.</p>
        <button 
          @click="searchQuery = ''; selectedType = 'all';"
          class="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-white hover:bg-slate-700"
        >
          Reset Filters
        </button>
      </div>

      <!-- POKEMON GRID -->
      <div v-else>
        <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          <li
            v-for="p in filteredList"
            :key="p.id"
            @click="goDetail(p.id)"
            class="group relative overflow-hidden rounded-2p glass-card p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
          >
            <!-- Watermark Pokeball Graphic -->
            <img
              src="/assets/poke-shadow.png"
              alt=""
              aria-hidden="true"
              class="pointer-events-none absolute -right-8 -bottom-8 w-44 opacity-10 group-hover:opacity-20 group-hover:rotate-45 transition duration-500"
            />

            <!-- Top Row: Index Badge & Caught Indicator -->
            <div class="flex items-center justify-between mb-2">
              <span class="font-mono text-xs font-extrabold tracking-widest text-slate-400 group-hover:text-yellow-400 transition-colors">
                #{{ formatId(p.id) }}
              </span>

              <span 
                v-if="store.isCaught(p.id)"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold"
              >
                <img src="/assets/pokeactive.png" class="w-3.5 h-3.5" alt="caught" />
                Caught
              </span>
            </div>

            <!-- Content Row: Sprite Artwork & Title -->
            <div class="flex items-center gap-5">
              <div class="relative shrink-0 flex items-center justify-center w-28 h-28 rounded-2xl bg-slate-900/50 border border-white/5 group-hover:border-white/20 transition">
                <img
                  :src="p.image"
                  :alt="p.name"
                  class="w-24 h-24 object-contain drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-110"
                  loading="lazy"
                />
              </div>

              <div class="min-w-0 flex-1">
                <h3 class="font-display text-2xl font-extrabold text-white capitalize truncate group-hover:text-yellow-400 transition-colors">
                  {{ p.name }}
                </h3>
                
                <div class="mt-2 flex items-center gap-2">
                  <span class="text-xs font-semibold text-slate-400 group-hover:text-slate-200 transition">
                    View Details & Stats →
                  </span>
                </div>
              </div>
            </div>
          </li>
        </ul>

        <!-- Incremental Loading Skeleton -->
        <div
          v-if="store.state.loadingList && store.state.list.length > 0"
          class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-6"
        >
          <div v-for="i in 6" :key="'sk'+i" class="skeleton h-36 rounded-2p"></div>
        </div>

        <!-- LOAD MORE BUTTON -->
        <div class="mt-12 mb-8 flex justify-center">
          <button
            :disabled="store.state.loadingList"
            @click="store.loadList"
            class="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-display font-extrabold text-sm transition-all duration-300 overflow-hidden shadow-xl disabled:opacity-50"
            :class="store.state.loadingList ? 'bg-slate-800 text-slate-400' : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 hover:shadow-amber-500/25 hover:scale-105'"
          >
            <template v-if="!store.state.loadingList">
              <span>Load More Pokémon</span>
              <img src="/assets/pokecatch.png" class="w-5 h-5 group-hover:rotate-45 transition-transform" alt="" />
            </template>
            <template v-else>
              <div class="w-5 h-5 rounded-full border-2 border-slate-400 border-t-amber-400 animate-spin"></div>
              <span>Fetching Data...</span>
            </template>
          </button>
        </div>

      </div>
    </main>
  </div>
</template>
