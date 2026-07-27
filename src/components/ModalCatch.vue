<template>
  <Transition name="fade">
    <div 
      v-if="modal.open" 
      class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div class="relative overflow-hidden glass-card rounded-3xl p-8 max-w-md w-full text-center border border-white/10 shadow-2xl">
        <!-- Background Ambient Glow -->
        <div class="absolute -top-24 -left-24 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-yellow-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <!-- 1. LOADING: Pokéball Shaking -->
        <div v-if="modal.step === 'loading'" class="flex flex-col items-center py-6">
          <div class="relative">
            <div class="absolute -inset-4 bg-yellow-400/20 rounded-full blur-xl animate-pulse"></div>
            <img 
              src="/assets/pokecatch.png" 
              class="relative w-20 h-20 animate-pokeballShake object-contain" 
              alt="throwing pokeball" 
            />
          </div>
          <h3 class="mt-6 text-xl font-display font-bold text-white">Throwing Pokéball...</h3>
          <p class="mt-1 text-sm text-slate-400">Holding your breath...</p>
        </div>

        <!-- 2. FAIL: Pokemon fled -->
        <div v-else-if="modal.step === 'fail'" class="flex flex-col items-center py-4">
          <div class="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-4">
            <img src="/assets/pokecatch.png" class="w-10 h-10 grayscale opacity-60 animate-bounce" alt="escaped" />
          </div>
          <h3 class="text-2xl font-display font-extrabold text-rose-400">Got Away!</h3>
          <p class="mt-2 text-slate-300">
            Oh no, <span class="font-bold text-white capitalize">{{ pokemonName }}</span> broke free and fled!
          </p>
          <button 
            class="mt-6 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition duration-200 border border-white/10" 
            @click="store.closeCatch()"
          >
            Try Again Next Time
          </button>
        </div>

        <!-- 3. SUCCESS: Nickname Form -->
        <div v-else-if="modal.step === 'nickname'" class="flex flex-col items-center">
          <div class="relative my-2">
            <div class="absolute -inset-6 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
            <img 
              v-if="modal.pokemon?.image"
              :src="modal.pokemon.image" 
              :alt="pokemonName"
              class="relative w-28 h-28 object-contain drop-shadow-poke animate-float"
            />
          </div>

          <span class="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 mb-2">
            🎉 GOTCHA!
          </span>

          <h2 class="text-2xl font-display font-black text-white">
            You caught <span class="capitalize text-yellow-400">{{ pokemonName }}</span>!
          </h2>
          <p class="text-xs text-slate-400 mt-1 mb-5">Give your new companion a nickname or leave blank.</p>

          <div class="w-full space-y-4">
            <input 
              v-model="nickname" 
              class="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 text-center font-medium transition" 
              :placeholder="`Nickname for ${pokemonName}...`" 
              @keyup.enter="onConfirm"
            />
            
            <div class="grid grid-cols-2 gap-3">
              <button 
                class="py-3 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm transition border border-white/5" 
                @click="store.closeCatch()"
              >
                Release
              </button>
              <button 
                class="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition" 
                @click="onConfirm"
              >
                Save to Pokédex
              </button>
            </div>
          </div>
        </div>

        <!-- 4. DONE: Success indicator -->
        <div v-else-if="modal.step === 'done'" class="flex flex-col items-center py-6">
          <div class="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4">
            <img src="/assets/pokeactive.png" class="w-10 h-10 animate-pulse" alt="saved" />
          </div>
          <h3 class="text-2xl font-display font-extrabold text-emerald-400">Added to Pokédex!</h3>
          <p class="mt-1 text-sm text-slate-400">Redirecting to your collection...</p>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";

const router = useRouter();
const store = usePokemonStore();
const modal = computed(() => store.state.catchModal);
const nickname = ref("");

const pokemonName = computed(() => {
  const n = modal.value?.pokemon?.name || "Pokémon";
  return n.charAt(0).toUpperCase() + n.slice(1);
});

function onConfirm() {
  if (modal.value?.pokemon?.id) {
    store.confirmCatch(modal.value.pokemon.id, nickname.value);
  }
}

watch(
  () => modal.value?.step,
  (step) => {
    if (step === "nickname") {
      nickname.value = "";
    }
    if (step === "done") {
      setTimeout(() => {
        store.closeCatch();
        router.push({ name: "Keep" });
      }, 700);
    }
  }
);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
