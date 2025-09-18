<template>
  <div v-if="detail" class="max-w-6xl mx-auto px-4 lg:px-6 py-6">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <!-- LEFT -->
      <div>
        <img class="h-9 mb-4" src="https://raw.githubusercontent.com/PokeAPI/media/master/logo/pokeapi_256.png" alt="logo" />
        <div class="text-sm text-slate-400">#{{ padded }}</div>
        <h2 class="text-3xl lg:text-4xl font-extrabold">{{ capName }}</h2>

        <div class="relative mt-4">
          <div class="absolute -right-10 top-14 w-48 h-48 rounded-full bg-white/60 blur-2xl"></div>
          <img :src="detail.image" :alt="detail.name" class="relative z-10 w-full max-w-xl drop-shadow-poke select-none animate-float" />
        </div>

        <button @click="toggleCatch" class="mt-6 btn rounded-xl shadow-chip bg-white border-none text-slate-800 normal-case flex items-center gap-2">
          <IconPokeball />
          <span>{{ isCaught ? `Release ${detail.name}` : `Catch ${detail.name}` }}</span>
        </button>
      </div>

      <!-- RIGHT PANEL (card) -->
      <div class="bg-white rounded-2p shadow-panel p-6">
        <!-- Tabs -->
        <div class="tabs bg-slate-100 rounded-full p-1 w-fit mb-4">
          <a :class="tabClass('about')" @click="tab='about'" class="tab tab-lg tab-bordered rounded-full px-5">About</a>
          <a :class="tabClass('stats')" @click="tab='stats'" class="tab tab-lg tab-bordered rounded-full px-5">Stats</a>
          <a :class="tabClass('moves')" @click="tab='moves'" class="tab tab-lg tab-bordered rounded-full px-5">Moves</a>
        </div>

        <!-- ABOUT -->
        <div v-if="tab==='about'" class="grid gap-4">
          <Row label="Types">
            <div class="flex flex-wrap gap-2">
              <span v-for="t in detail.types" :key="t" class="px-2 py-1 rounded bg-green-100 text-green-700 font-semibold text-sm capitalize">{{ t }}</span>
            </div>
          </Row>
          <Row label="Height">{{ meters }} (m)</Row>
          <Row label="Weight">{{ kilograms }} (kg)</Row>
          <Row label="Abilities">
            <div class="flex flex-wrap gap-2">
              <span v-for="a in detail.abilities" :key="a" class="px-2 py-1 rounded bg-yellow-100 text-yellow-700 font-semibold text-sm capitalize">{{ a }}</span>
            </div>
          </Row>
          <Row label="Experience">{{ detail.base_experience }} (Exp)</Row>
        </div>

        <!-- STATS -->
        <div v-else-if="tab==='stats'" class="grid gap-3">
          <div v-for="s in detail.stats" :key="s.name" class="grid grid-cols-[160px_1fr_48px] items-center gap-3">
            <div class="capitalize font-semibold text-slate-700">{{ s.name.replace('-', ' ') }}</div>
            <progress class="progress progress-warning w-full" :value="clamp(s.value)" max="255"></progress>
            <div class="text-right font-semibold">{{ s.value }}</div>
          </div>
        </div>

        <!-- MOVES -->
        <div v-else class="max-h-80 overflow-y-auto pr-1">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
            <span v-for="m in detail.moves" :key="m" class="text-sm border rounded-lg bg-gray-50 px-3 py-2 text-center">{{ m }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- fallback loading -->
  <div v-else class="py-16 text-center text-slate-500">Loading detail…</div>
</template>

<script>
import { inject, ref, computed, onMounted, watch } from "vue";
import IconPokeball from "./IconPokeball.vue";

export default {
  name: "PokemonDetail",
  components: {
    IconPokeball,
    Row: {
      props: { label: String },
      template: `<div class="grid grid-cols-[160px_1fr] gap-3 items-start">
          <div class="font-bold text-slate-700">{{ label }}</div>
          <div><slot /></div>
        </div>`,
    },
  },
  props: { pokemonId: { type: [String, Number], required: true } },
  setup(props) {
    const store = inject("pokemonStore");
    const detail = ref(null);
    const tab = ref("about");

    const load = async () => { detail.value = await store.loadDetail(props.pokemonId); };
    onMounted(load);
    watch(() => props.pokemonId, load);

    const isCaught = computed(() => store.isCaught(Number(props.pokemonId)));
    const capName = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
    const capNameC = computed(() => capName(detail.value?.name));
    const padded = computed(() => String(props.pokemonId).padStart(4, "0"));
    const meters = computed(() => detail.value?.height ? (detail.value.height/10).toFixed(1) : "-");
    const kilograms = computed(() => detail.value?.weight ? (detail.value.weight/10).toFixed(1) : "-");

    function toggleCatch(){ store.toggleCatch(Number(props.pokemonId)); }
    function clamp(v){ return Math.max(1, Math.min(255, v)); }
    function tabClass(k){ return ["tab", tab.value===k ? "bg-tab text-slate-900 font-extrabold shadow" : "text-slate-500"]; }

    return { detail, tab, isCaught, capName: capNameC, padded, meters, kilograms, toggleCatch, clamp, tabClass };
  },
};
</script>
