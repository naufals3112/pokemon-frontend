<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { formatId } from "../services/pokeapi.js";

const router = useRouter();
const store = usePokemonStore();

onMounted(() => {
  if (store.state.list.length === 0) store.loadList();
});

function goDetail(id)  { router.push({ name: "Detail", params: { id } }); }
function goBattle()    { router.push({ name: "Battle" }); }
function goKeep()      { router.push({ name: "Keep" }); }
</script>

<template>
  <main class="min-h-screen bg-[#E9EFFA] overflow-x-hidden">
    <div class="mx-5 lg:mx-24">
      <!-- Header -->
      <header class="flex items-center justify-between py-6">
        <img
          src="/assets/pokemon-logo.png"
          alt="Pokémon"
          class="h-8 opacity-90 select-none cursor-pointer"
          @click="router.push({ name: 'Home' })"
        />

        <div class="flex items-center gap-3">
          <!-- Chip Catch (klik -> Keep) -->
          <button
            class="bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-chip ring-1 ring-black/5
                   flex items-center gap-2 transition-colors hover:bg-tab"
            @click="goKeep"
            title="Lihat koleksi"
          >
            <span class="text-sm text-slate-700">{{ store.caughtCount }} Catch</span>
            <img src="/assets/pokecatch.png" alt="" class="w-5 h-5" />
          </button>

          <button
            class="rounded-lg bg-rose-500 px-4 py-1.5 text-white font-semibold shadow hover:bg-rose-600"
            @click="goBattle"
          >
            Battle
          </button>
        </div>
      </header>

      <!-- HERO -->
      <section class="text-center pt-4 pb-8">
        <h1 class="text-4xl sm:text-5xl font-extrabold text-slate-900">Welcome to the Pokédex</h1>
        <p class="mt-2 text-slate-600">Cari dan tangkap semua Pokémon favoritmu!</p>
      </section>

      <!-- INITIAL LOADING (chip di tengah, spinner pokeloading) -->
      <div
        v-if="store.state.loadingList && store.state.list.length === 0"
        class="py-20 grid place-items-center"
      >
        <div
          class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-black/5
                 shadow-chip select-none"
        >
          <img src="/assets/pokeloading.png" class="w-5 h-5 animate-spinSlow" alt="" />
          <span class="font-semibold text-slate-900">Loading</span>
        </div>
      </div>

      <!-- LIST + LOAD MORE -->
      <div v-else>
        <!-- GRID LIST -->
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="p in store.state.list"
            :key="p.id"
            @click="goDetail(p.id)"
            class="group cursor-pointer relative overflow-hidden rounded-2xl bg-white/85 backdrop-blur-md
                   ring-1 ring-black/5 shadow transition-all duration-300
                   hover:-translate-y-0.5 hover:shadow-lg"
          >
            <!-- dekor -->
            <img
              src="/assets/poke-shadow.png"
              alt=""
              aria-hidden="true"
              class="pointer-events-none absolute -right-10 top-1/2 w-56 -translate-y-1/2 opacity-25
                     transition duration-500 group-hover:opacity-35"
            />

            <div class="flex items-center gap-6 p-6">
              <img
                :src="p.image"
                :alt="p.name"
                class="h-32 w-32 object-contain drop-shadow-md
                       transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />

              <div class="min-w-0">
                <!-- nomor → kuning saat hover -->
                <div
                  class="text-[13px] tracking-[0.22em] font-semibold text-gray-400
                         transition-colors duration-300 group-hover:text-yellow-400"
                >
                  {{ formatId(p.id) }}
                </div>

                <div class="mt-1 flex items-center gap-2">
                  <!-- icon merah jika sudah tertangkap -->
                  <img
                    v-if="store.isCaught(p.id)"
                    src="/assets/pokeactive.png"
                    class="h-5 w-5 opacity-90"
                    alt="caught"
                  />
                  <h3 class="text-2xl font-semibold text-slate-900 truncate">
                    {{ p.name }}
                  </h3>
                </div>
              </div>
            </div>
          </li>
        </ul>

        <!-- Skeleton baris tambahan saat Load More -->
        <div
          v-if="store.state.loadingList && store.state.list.length > 0"
          class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-6"
        >
          <div v-for="i in 6" :key="'sk'+i" class="skeleton h-[128px] rounded-2xl"></div>
        </div>

        <!-- LOAD MORE -->
        <div class="my-10 flex justify-center">
          <button
            :disabled="store.state.loadingList"
            @click="store.loadList"
            :class="[
              'rounded-xl px-5 py-2 font-semibold ring-1 ring-black/5 hover:shadow transition-colors',
              store.state.loadingList ? 'bg-tab text-slate-900' : 'bg-white text-slate-900 hover:bg-tab'
            ]"
          >
            <template v-if="!store.state.loadingList">Load More</template>
            <template v-else>
              <img
                src="/assets/pokeloading.png"
                class="w-5 h-5 animate-spinSlow inline-block mr-2 align-[-2px]"
                alt=""
              />
              Loading
            </template>
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
