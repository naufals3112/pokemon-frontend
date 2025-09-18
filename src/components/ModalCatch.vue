<template>
  <div v-if="modal.open" class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-panel p-6 max-w-sm w-full text-center">
      <!-- LOADING: pakai pokecatch (lempar bola) -->
      <div v-if="modal.step==='loading'" class="flex flex-col items-center">
        <img src="/assets/pokecatch.png" class="w-16 h-16 animate-spinSlow" alt="loading" />
        <p class="mt-4 font-semibold text-slate-700">Throwing Pokéball...</p>
      </div>

      <!-- FAIL: ikon naik-turun -->
      <div v-else-if="modal.step==='fail'" class="flex flex-col items-center">
        <img src="/assets/pokecatch.png" class="w-14 h-14 animate-[float_1.2s_ease-in-out_infinite]" alt="run" />
        <p class="mt-4 font-semibold text-rose-600">Oops {{ modal.pokemon?.name }} run...</p>
        <button class="mt-4 btn" @click="store.closeCatch()">Close</button>
      </div>

      <!-- SUCCESS → Nickname -->
      <div v-else-if="modal.step==='nickname'" class="flex flex-col gap-3">
        <h2 class="font-semibold">Wow! You caught {{ modal.pokemon?.name }}</h2>
        <input v-model="nickname" class="input input-bordered w-full" placeholder="Give a nickname..." />
        <div class="flex gap-2 justify-center">
          <button class="btn" @click="store.closeCatch()">Release</button>
          <button class="btn btn-warning" @click="onConfirm">Catch</button>
        </div>
      </div>

      <!-- DONE: pakai pokeactive -->
      <div v-else-if="modal.step==='done'" class="flex flex-col items-center">
        <img src="/assets/pokecatch.png" class="w-14 h-14" alt="done" />
        <p class="mt-4 font-semibold text-green-600">Well Done, Check My Pokémon List…</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";

const router = useRouter();
const store = usePokemonStore();
const modal = computed(() => store.state.catchModal);
const nickname = ref("");

function onConfirm() {
  store.confirmCatch(modal.value.pokemon.id, nickname.value);
}

// selesai → auto-tutup + pindah ke Keep
watch(
  () => modal.value.step,
  (s) => {
    if (s === "done") {
      setTimeout(() => {
        store.closeCatch();
        router.push({ name: "Keep" });
      }, 600);
    }
  }
);
</script>
