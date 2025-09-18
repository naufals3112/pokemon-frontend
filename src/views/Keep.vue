<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";

const router = useRouter();
const store = usePokemonStore();

// grup koleksi: [{ id, name, image, nicknames: [...] }]
const groups = store.keepGroups;
const count  = computed(() => store.caughtCount);

function goDetail(id) {
  router.push({ name: "Detail", params: { id } });
}

function confirmRemove(id, name) {
  if (confirm(`Hapus semua ${name} dari koleksi?`)) {
    store.removeGroup(id);
  }
}
</script>

<template>
  <main class="min-h-screen bg-[#E9EFFA]">
    <div class="mx-5 lg:mx-24 py-6">
      <!-- Header: tetap seperti desainmu -->
      <header class="flex items-center justify-between mb-6">
        <img
          src="/assets/pokemon-logo.png"
          alt="Pokémon"
          class="h-8 cursor-pointer select-none"
          @click="router.push({ name: 'Home' })"
        />

        <div class="flex items-center gap-3">
          <span
            class="rounded-full bg-white/80 px-4 py-1.5 ring-1 ring-black/5 text-sm shadow-chip select-none"
          >
            {{ count }} Catch
            <img src="/assets/pokecatch.png" class="inline-block w-4 h-4 ml-1 align-[-2px]" />
          </span>

          <router-link
            to="/pokedex"
            class="rounded-xl bg-tab px-5 py-2 font-semibold ring-1 ring-black/5"
          >
            Keep
          </router-link>

          <router-link
            to="/history"
            class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab font-semibold"
          >
            History
          </router-link>
        </div>
      </header>

      <!-- Kosong -->
      <div v-if="groups.length===0" class="text-center py-16 text-slate-600">
        Belum ada Pokémon tertangkap.
      </div>

      <!-- Grid kartu koleksi -->
      <ul v-else class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <li
          v-for="g in groups"
          :key="g.id"
          class="group relative rounded-2xl bg-white ring-1 ring-black/5 shadow p-5 overflow-hidden
                 hover:shadow-[0_20px_50px_rgba(0,0,0,.12)] transition cursor-pointer"
          @click="goDetail(g.id)"
        >
          <!-- dekor pokeball -->
          <img
            src="/assets/poke-shadow.png"
            class="absolute right-4 -top-3 w-28 opacity-20 select-none"
            alt=""
            aria-hidden="true"
          />

          <!-- tombol hapus (tidak ikut klik ke detail) -->
          <button
            @click.stop="confirmRemove(g.id, g.name)"
            class="absolute -left 3 -top 1 grid place-items-center w-7 h-7 rounded-full bg-rose-500 text-white shadow"
            title="Remove"
          >×</button>

          <div class="flex items-center gap-5">
            <div class="min-w-0">
              <!-- nomor tidak ketutupan tombol -->
              <div class="text-[12px] tracking-[0.22em] text-slate-400">
                {{ formatId(g.id) }}
              </div>
              <div class="text-2xl font-bold capitalize truncate">
                {{ g.name }}
              </div>
            </div>

            <img
              :src="g.image"
              :alt="g.name"
              class="h-28 ml-auto drop-shadow-md select-none"
            />
          </div>

          <!-- nickname disembunyikan sesuai request -->
        </li>
      </ul>
    </div>
  </main>
</template>
