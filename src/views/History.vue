<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";
import Navbar from "../components/Navbar.vue";

const router = useRouter();
const store = usePokemonStore();

const historyList = computed(() => store.historyOrdered.value ?? store.historyOrdered);

function formatDate(ts) {
  if (!ts) return "-";
  return new Date(ts).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function onClear() {
  if (confirm("Hapus semua riwayat aktivitas?")) {
    store.clearHistory();
  }
}
</script>

<template>
  <div class="min-h-screen pb-16">
    <Navbar />

    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
      
      <!-- HEADER BANNER -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 mb-8 border border-white/10 flex items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs font-bold mb-2">
            <span>📜 AUDIT TRAIL LOG</span>
          </div>
          <h1 class="font-display text-3xl font-black text-white">Activity History</h1>
          <p class="text-xs text-slate-400 mt-1">Catatan setiap transaksi penangkapan, pelepasliaran, dan pertempuran Pokémon.</p>
        </div>

        <button 
          v-if="historyList.length > 0"
          @click="onClear"
          class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-white/10 text-xs font-bold transition"
        >
          Clear History
        </button>
      </div>

      <!-- EMPTY STATE -->
      <div 
        v-if="historyList.length === 0" 
        class="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto my-12"
      >
        <img src="/assets/pokecatch.png" class="w-16 h-16 mx-auto opacity-30 grayscale" alt="" />
        <h3 class="mt-4 text-xl font-display font-bold text-white">No Activity Logged</h3>
        <p class="mt-1 text-xs text-slate-400">Riwayat aktivitas kamu masih kosong.</p>
      </div>

      <!-- TIMELINE LIST -->
      <div v-else class="space-y-3 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-white/10">
        <div
          v-for="(item, idx) in historyList"
          :key="idx"
          class="relative pl-12 glass-card rounded-2xl p-4 border border-white/10 flex items-center justify-between gap-4"
        >
          <!-- Timeline Dot Badge -->
          <div 
            class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-slate-950 flex items-center justify-center text-[10px]"
            :class="item.type === 'catch' ? 'bg-emerald-500' : 'bg-rose-500'"
          >
          </div>

          <div class="flex items-center gap-4 min-w-0">
            <img :src="item.image" :alt="item.name" class="w-12 h-12 object-contain drop-shadow-md shrink-0" />
            
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                  :class="item.type === 'catch' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'"
                >
                  {{ item.type }}
                </span>

                <h4 class="font-display font-bold text-white capitalize truncate">
                  {{ item.name }}
                </h4>
              </div>

              <p v-if="item.nickname" class="text-xs text-amber-400 mt-0.5 font-medium">
                Nickname: "{{ item.nickname }}"
              </p>
            </div>
          </div>

          <span class="font-mono text-[11px] text-slate-400 shrink-0">
            {{ formatDate(item.ts) }}
          </span>
        </div>
      </div>

    </main>
  </div>
</template>
