<script setup>
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";

const router = useRouter();
const store  = usePokemonStore();
const items  = store.historyOrdered;

const artUrl = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const iconFor = (t) => (t === "catch" ? "/assets/pokecatch.png" : "/assets/pokesmall.png");
const fmt = (ts) => new Date(ts).toLocaleString();

function goKeep() { router.push({ name: "Keep" }); }
function clearAll() {
  if (confirm("Bersihkan semua riwayat?")) store.clearHistory();
}
</script>

<template>
  <main class="min-h-screen bg-[#E9EFFA] overflow-x-hidden">
    <div class="mx-5 lg:mx-24 py-6">
      <!-- Header -->
      <header class="flex items-center justify-between">
        <img src="/assets/pokemon-logo.png" class="h-8 cursor-pointer" @click="router.push({name:'Home'})" />
        <div class="flex gap-3 items-center">
          <button
            class="bg-white/90 px-4 py-2 rounded-full shadow-chip ring-1 ring-black/5 flex items-center gap-2 transition-colors hover:bg-tab"
            title="Lihat koleksi"
            @click="goKeep"
          >
            <span class="text-sm text-slate-700">{{ store.caughtCount }} Catch</span>
            <img src="/assets/pokecatch.png" class="w-5 h-5" />
          </button>

          <div class="bg-white rounded-full p-1 shadow-chip ring-1 ring-black/5 flex gap-1">
            <button class="px-4 py-2 rounded-full hover:bg-slate-100" @click="goKeep">Keep</button>
            <button class="px-4 py-2 rounded-full bg-tab font-semibold">History</button>
          </div>
        </div>
      </header>

      <div v-if="items.length === 0" class="text-center text-slate-500 mt-16">Riwayat kosong.</div>

      <div v-else class="mt-8 space-y-4">
        <div
          v-for="(it, idx) in items"
          :key="idx"
          class="bg-white rounded-2xl ring-1 ring-black/5 shadow-card p-4 flex items-center gap-4"
        >
          <!-- Gambar Pokémon -->
          <img :src="it.image || artUrl(it.id)" :alt="it.name" class="h-14 w-14 object-contain select-none" />

          <div class="flex-1 min-w-0">
            <!-- Nomor + Nama -->
            <div class="flex items-center gap-2">
              <span class="inline-block px-2 py-0.5 text-xs rounded bg-slate-100 text-slate-600 tracking-widest">
                {{ formatId(it.id) }}
              </span>
              <div class="font-semibold capitalize truncate">{{ it.name }}</div>
            </div>

            <!-- Deskripsi -->
            <div class="text-sm text-slate-600 mt-0.5">
              <template v-if="it.type==='catch'">
                Caught<span v-if="it.nickname"> — “{{ it.nickname }}”</span>
              </template>
              <template v-else>
                Released<span v-if="it.qty"> (x{{ it.qty }})</span>
              </template>
            </div>

            <!-- Waktu -->
            <div class="text-xs text-slate-400">{{ fmt(it.ts) }}</div>
          </div>

          <!-- Ikon peristiwa -->
          <img :src="iconFor(it.type)" class="w-7 h-7 opacity-90" alt="" />
        </div>

        <div class="pt-2">
          <button class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab font-semibold" @click="clearAll">
            Clear history
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
