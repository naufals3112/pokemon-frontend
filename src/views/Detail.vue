<!-- src/views/Detail.vue -->
<script setup>
import { onMounted, computed, ref } from "vue";           /* ← ref ditambahkan */
import { useRoute, useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";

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

function onToggleCatch() { store.toggleCatch(id); }
function goHome() { router.push({ name: "Home" }); }

const tab = ref("about");
function setTab(k){ tab.value = k; }
function tabClass(k){
  return [
    "px-5 py-2 rounded-full font-semibold transition-all select-none",
    k === tab.value ? "bg-yellow-400 text-slate-900 shadow" : "text-slate-600 hover:text-slate-900",
  ];
}
function clamp(v){ return Math.max(1, Math.min(255, v)); }
</script>

<template>
  <div class="min-h-screen bg-page">
    <div class="max-w-6xl mx-auto px-4 lg:px-6 pt-6">
      <img src="/assets/pokemon-logo.png" alt="Pokémon" class="h-8 cursor-pointer select-none" @click="goHome" />
    </div>

    <div class="max-w-6xl mx-auto px-4 lg:px-6 mt-6">
      <div class="grid gap-10 lg:grid-cols-2 items-start">
        <!-- LEFT -->
        <div class="relative">
          <div class="text-center mb-3">
            <div class="text-sm text-slate-400">#{{ formatId(id) }}</div>
            <div class="mt-1 flex items-center justify-center gap-2">
              <img :src="isOwned ? '/assets/pokeactive.png' : '/assets/pokesmall.png'" alt="" class="w-5 h-5" />
              <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">{{ nameC }}</h1>
              <span v-if="isOwned" class="ml-1 inline-block rounded bg-black text-white text-xs px-2 py-0.5">owned</span>
            </div>
          </div>

          <!-- UBAH ukuran gambar lewat class w-[420px] ini -->
          <div class="mt-4 flex justify-center">
            <img v-if="detail" :src="detail.image" :alt="detail.name"
                 class="w-[420px] max-w-full drop-shadow-poke select-none" />
          </div>

          <div class="mt-6 flex justify-center">
            <button @click="onToggleCatch"
              class="group inline-flex items-center gap-3 rounded-2xl bg-white px-5 py-3
                     font-semibold text-slate-800 ring-1 ring-black/5 shadow-chip
                     hover:bg-yellow-400 hover:text-slate-900 transition">
              <img src="/assets/pokecatch.png" alt="" class="w-6 h-6 motion-safe:animate-[float_1.4s_ease-in-out_infinite]" />
              <span>{{ isOwned ? `Release ${nameC}` : `Catch ${nameC}` }}</span>
            </button>
          </div>

          <div class="pointer-events-none absolute -z-10 left-10 bottom-14 w-40 h-24 opacity-35"
               style="background-image: radial-gradient(circle at center, rgba(239,68,68,.18) 2px, transparent 3px);
                      background-size: 16px 16px;" />
        </div>

        <!-- RIGHT -->
        <div class="bg-white rounded-2p shadow-panel p-6 pt-4">
          <div class="w-full flex justify-center mb-5">
            <div class="bg-slate-100/80 rounded-full p-1 shadow-sm flex gap-1">
              <button :class="tabClass('about')" @click="setTab('about')">About</button>
              <button :class="tabClass('stats')" @click="setTab('stats')">Stats</button>
              <button :class="tabClass('moves')" @click="setTab('moves')">Moves</button>
            </div>
          </div>

          <!-- ABOUT -->
          <div v-if="tab==='about'" class="grid gap-4">
            <div class="grid grid-cols-[140px_1fr] items-start gap-3">
              <div class="font-bold text-slate-700">Types</div>
              <div class="flex flex-wrap gap-2">
                <span v-for="t in detail?.types || []" :key="t"
                      class="px-2 py-1 rounded bg-green-100 text-green-700 font-semibold text-sm capitalize">{{ t }}</span>
              </div>
            </div>
            <div class="grid grid-cols-[140px_1fr] items-start gap-3">
              <div class="font-bold text-slate-700">Height</div>
              <div>{{ detail ? (detail.height/10).toFixed(1) : '-' }} (m)</div>
            </div>
            <div class="grid grid-cols-[140px_1fr] items-start gap-3">
              <div class="font-bold text-slate-700">Weight</div>
              <div>{{ detail ? (detail.weight/10).toFixed(1) : '-' }} (kg)</div>
            </div>
            <div class="grid grid-cols-[140px_1fr] items-start gap-3">
              <div class="font-bold text-slate-700">Abilities</div>
              <div class="flex flex-wrap gap-2">
                <span v-for="a in detail?.abilities || []" :key="a"
                      class="inline-flex items-center gap-2 px-2 py-1 rounded bg-yellow-100 text-slate-800 font-semibold text-sm capitalize">
                  <img src="/assets/pikachu.png" alt="" class="w-4 h-4" />
                  {{ a }}
                </span>
              </div>
            </div>
            <div class="grid grid-cols-[140px_1fr] items-start gap-3">
              <div class="font-bold text-slate-700">Experience</div>
              <div>{{ detail?.base_experience }} (Exp)</div>
            </div>
          </div>

          <!-- STATS -->
          <div v-else-if="tab==='stats'" class="grid gap-3">
            <div v-for="s in detail?.stats || []" :key="s.name" class="grid grid-cols-[160px_1fr_48px] items-center gap-3">
              <div class="capitalize font-semibold text-slate-700">{{ s.name.replace('-', ' ') }}</div>
              <progress class="progress progress-warning w-full" :value="clamp(s.value)" max="255"></progress>
              <div class="text-right font-semibold">{{ s.value }}</div>
            </div>
          </div>

          <!-- MOVES -->
          <div v-else class="max-h-80 overflow-y-auto pr-1">
            <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
              <span v-for="m in detail?.moves || []" :key="m"
                    class="text-sm border rounded-lg bg-gray-50 px-3 py-2 text-center">{{ m }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!detail" class="py-20 text-center text-slate-500">Loading detail…</div>
  </div>
</template>

<style scoped>
@keyframes float {
  0% { transform: translateY(0) }
  50% { transform: translateY(-6px) }
  100% { transform: translateY(0) }
}
</style>
