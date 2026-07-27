<script setup>
import { onMounted, computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";
import Navbar from "../components/Navbar.vue";

const store = usePokemonStore();
const route = useRoute();
const router = useRouter();

const id = Number(route.params.id);

onMounted(() => store.loadDetail(id));

const detail = computed(() => store.state.selectedDetail);
const isOwned = computed(() => store.isCaught(id));
const nameC = computed(() =>
  detail.value?.name ? detail.value.name[0].toUpperCase() + detail.value.name.slice(1) : ""
);

function onToggleCatch() {
  if (!detail.value) return;
  if (isOwned.value) {
    store.toggleCatch(id);
  } else {
    store.openCatch({
      id,
      name: detail.value.name,
      image: detail.value.image,
    });
  }
}

function goHome() { router.push({ name: "Home" }); }
function goBattle() { router.push({ name: "Battle", params: { id } }); }

const tab = ref("about");
function setTab(k) { tab.value = k; }
function tabClass(k) {
  return [
    "px-6 py-2.5 rounded-xl font-display font-extrabold text-xs tracking-wider uppercase transition-all duration-200 select-none cursor-pointer",
    k === tab.value 
      ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20" 
      : "text-slate-400 hover:text-white hover:bg-white/5",
  ];
}

function clamp(v) { return Math.max(1, Math.min(255, v)); }

function getStatColor(value) {
  if (value >= 100) return "bg-emerald-500 shadow-emerald-500/50";
  if (value >= 70) return "bg-amber-400 shadow-amber-400/50";
  return "bg-rose-500 shadow-rose-500/50";
}

// Elemental type badge styling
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
    <Navbar />

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
      
      <!-- Back Navigation Button -->
      <button 
        @click="goHome"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-slate-300 hover:text-white text-xs font-bold transition mb-6 border border-white/10"
      >
        <span>← Back to Pokédex Explorer</span>
      </button>

      <!-- Loading State -->
      <div v-if="store.state.loadingDetail || !detail" class="py-24 text-center">
        <div class="w-16 h-16 rounded-full border-4 border-amber-400/20 border-t-amber-400 animate-spin mx-auto"></div>
        <p class="mt-4 font-display font-bold text-slate-300">Loading Pokémon Specs...</p>
      </div>

      <!-- Main Detail Grid -->
      <div v-else class="grid gap-8 lg:grid-cols-12 items-start">
        
        <!-- LEFT COLUMN: Artwork Showcase -->
        <div class="lg:col-span-5 relative glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl flex flex-col items-center">
          
          <!-- Top Row Badges -->
          <div class="w-full flex items-center justify-between">
            <span class="font-mono text-sm font-extrabold tracking-widest text-slate-400 bg-slate-900/60 px-3 py-1 rounded-full border border-white/5">
              #{{ formatId(id) }}
            </span>

            <span 
              v-if="isOwned" 
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold"
            >
              <img src="/assets/pokeactive.png" class="w-4 h-4" alt="" />
              OWNED
            </span>
          </div>

          <!-- Title -->
          <h1 class="mt-4 font-display text-4xl sm:text-5xl font-black text-white capitalize text-center">
            {{ nameC }}
          </h1>

          <!-- Type Pills -->
          <div class="mt-3 flex flex-wrap gap-2 justify-center">
            <span
              v-for="t in detail.types"
              :key="t"
              :class="['px-3.5 py-1 rounded-full text-xs font-bold capitalize border', typeColors[t] || 'bg-slate-800 text-slate-300 border-white/10']"
            >
              {{ t }}
            </span>
          </div>

          <!-- High-Res Artwork Showcase with Ambient Glow -->
          <div class="relative my-8 flex justify-center items-center">
            <div class="absolute w-64 h-64 bg-amber-500/20 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
            <img
              :src="detail.image"
              :alt="detail.name"
              class="relative z-10 w-72 sm:w-80 h-72 sm:h-80 object-contain drop-shadow-poke animate-float select-none"
            />
          </div>

          <!-- Action Buttons -->
          <div class="w-full space-y-3">
            <button
              @click="onToggleCatch"
              :class="[
                'w-full py-4 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center gap-3 transition-all duration-300 shadow-xl',
                isOwned 
                  ? 'bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-500/30' 
                  : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:scale-[1.02] text-slate-950 shadow-amber-500/20'
              ]"
            >
              <img src="/assets/pokecatch.png" class="w-6 h-6 animate-pulse" alt="" />
              <span>{{ isOwned ? `Release ${nameC} from Collection` : `Catch ${nameC}` }}</span>
            </button>

            <button
              v-if="isOwned"
              @click="goBattle"
              class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 transition duration-200 shadow-lg shadow-rose-500/20"
            >
              <span>Battle with {{ nameC }}</span>
              <span>⚔️</span>
            </button>
          </div>
        </div>

        <!-- RIGHT COLUMN: Specs & Stats Card -->
        <div class="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
          
          <!-- Tabs Bar Header -->
          <div class="flex justify-center mb-8 border-b border-white/10 pb-4">
            <div class="bg-slate-900/80 p-1.5 rounded-2xl border border-white/5 flex gap-1">
              <button :class="tabClass('about')" @click="setTab('about')">About</button>
              <button :class="tabClass('stats')" @click="setTab('stats')">Base Stats</button>
              <button :class="tabClass('moves')" @click="setTab('moves')">Move Set</button>
            </div>
          </div>

          <!-- TAB 1: ABOUT SPECS -->
          <div v-if="tab === 'about'" class="space-y-6">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <!-- Height -->
              <div class="bg-slate-900/60 p-4 rounded-2xl border border-white/5">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Height</span>
                <span class="text-2xl font-display font-extrabold text-white mt-1 block">
                  {{ (detail.height / 10).toFixed(1) }} <span class="text-sm font-normal text-slate-400">m</span>
                </span>
              </div>

              <!-- Weight -->
              <div class="bg-slate-900/60 p-4 rounded-2xl border border-white/5">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Weight</span>
                <span class="text-2xl font-display font-extrabold text-white mt-1 block">
                  {{ (detail.weight / 10).toFixed(1) }} <span class="text-sm font-normal text-slate-400">kg</span>
                </span>
              </div>

              <!-- Base Exp -->
              <div class="bg-slate-900/60 p-4 rounded-2xl border border-white/5 col-span-2 sm:col-span-1">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Base Exp</span>
                <span class="text-2xl font-display font-extrabold text-yellow-400 mt-1 block">
                  {{ detail.base_experience || '-' }} <span class="text-sm font-normal text-slate-400">XP</span>
                </span>
              </div>
            </div>

            <!-- Abilities -->
            <div class="bg-slate-900/60 p-5 rounded-2xl border border-white/5">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">Special Abilities</span>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="a in detail.abilities"
                  :key="a"
                  class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-sm font-semibold capitalize border border-white/10"
                >
                  <span class="text-amber-400">⚡</span>
                  {{ a }}
                </span>
              </div>
            </div>
          </div>

          <!-- TAB 2: BASE STATS -->
          <div v-else-if="tab === 'stats'" class="space-y-4">
            <div
              v-for="s in detail.stats"
              :key="s.name"
              class="space-y-1.5"
            >
              <div class="flex justify-between items-center text-xs font-bold">
                <span class="capitalize text-slate-300">{{ s.name.replace('-', ' ') }}</span>
                <span class="text-white font-mono">{{ s.value }} / 255</span>
              </div>

              <div class="h-3 w-full rounded-full bg-slate-900 overflow-hidden p-0.5 border border-white/5">
                <div 
                  class="h-full rounded-full transition-all duration-1000 shadow-sm"
                  :class="getStatColor(s.value)"
                  :style="{ width: `${(clamp(s.value) / 255) * 100}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- TAB 3: MOVES -->
          <div v-else class="max-h-96 overflow-y-auto pr-2">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <span
                v-for="m in detail.moves"
                :key="m"
                class="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/5 text-slate-300 text-xs font-medium text-center truncate hover:border-amber-400/40 hover:text-white transition cursor-default capitalize"
              >
                {{ m }}
              </span>
            </div>
          </div>

        </div>
      </div>
    </main>
  </div>
</template>
