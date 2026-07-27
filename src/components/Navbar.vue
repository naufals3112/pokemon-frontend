<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";

const router = useRouter();
const route = useRoute();
const store = usePokemonStore();

const caughtCount = computed(() => store.caughtCount.value ?? store.caughtCount);
const winStreak = computed(() => store.state.battle?.winStreak || 0);

function isCurrentRoute(routeName) {
  return route.name === routeName;
}
</script>

<template>
  <header class="sticky top-3 z-50 px-4 sm:px-6 lg:px-8 mb-6">
    <nav class="max-w-7xl mx-auto glass-panel rounded-2xl p-3 sm:px-6 flex items-center justify-between shadow-glass transition-all duration-300">
      
      <!-- Brand Logo -->
      <div 
        @click="router.push({ name: 'Home' })"
        class="flex items-center gap-3 cursor-pointer group"
      >
        <div class="relative flex items-center justify-center">
          <div class="absolute -inset-1 bg-gradient-to-r from-red-500 to-yellow-500 rounded-full blur opacity-40 group-hover:opacity-80 transition duration-300"></div>
          <img 
            src="/assets/pokesmall.png" 
            alt="Pokeball" 
            class="relative w-8 h-8 object-contain transition-transform duration-500 group-hover:rotate-180"
          />
        </div>
        
        <div class="flex flex-col">
          <span class="font-display font-black text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent group-hover:from-yellow-400 group-hover:to-rose-500 transition-all duration-300">
            POKÉDEX
          </span>
          <span class="text-[10px] font-semibold tracking-widest text-slate-400 -mt-1 uppercase">
            Kanto Gen I
          </span>
        </div>
      </div>

      <!-- Center Navigation Tabs -->
      <div class="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-xl border border-white/5">
        <router-link
          to="/"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2',
            isCurrentRoute('Home') 
              ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          ]"
        >
          <span>Explorer</span>
        </router-link>

        <router-link
          to="/pokedex"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2',
            isCurrentRoute('Keep') 
              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold shadow-lg shadow-amber-500/25' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          ]"
        >
          <span>Collection</span>
          <span 
            v-if="caughtCount > 0"
            class="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-950/40 text-amber-300 border border-amber-400/30"
          >
            {{ caughtCount }}
          </span>
        </router-link>

        <router-link
          to="/battle"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2',
            isCurrentRoute('Battle') 
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          ]"
        >
          <span>Battle</span>
          <span 
            v-if="winStreak > 0"
            class="px-1.5 py-0.5 text-[10px] font-extrabold rounded bg-red-500 text-white animate-pulse"
          >
            🔥 {{ winStreak }}
          </span>
        </router-link>

        <router-link
          to="/history"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2',
            isCurrentRoute('History') 
              ? 'bg-slate-700 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          ]"
        >
          <span>History</span>
        </router-link>
      </div>

      <!-- Action & Mobile Quick Navigation -->
      <div class="flex items-center gap-2">
        <!-- Collection Quick Pill -->
        <button
          @click="router.push({ name: 'Keep' })"
          class="flex items-center gap-2 bg-gradient-to-r from-slate-800 to-slate-900 border border-white/10 hover:border-amber-400/40 px-3.5 py-1.5 rounded-xl transition duration-300 shadow-chip group"
        >
          <img src="/assets/pokecatch.png" alt="Pokeball" class="w-5 h-5 group-hover:rotate-45 transition-transform" />
          <span class="text-xs font-bold text-slate-200 group-hover:text-amber-400">
            {{ caughtCount }} <span class="hidden sm:inline">Caught</span>
          </span>
        </button>

        <!-- Battle CTA Button -->
        <button
          @click="router.push({ name: 'Battle' })"
          class="relative group overflow-hidden rounded-xl p-[1px] font-bold text-sm"
        >
          <span class="absolute inset-0 bg-gradient-to-r from-rose-500 via-yellow-500 to-rose-600 rounded-xl animate-pulse"></span>
          <span class="relative flex items-center gap-1.5 px-4 py-1.5 rounded-[11px] bg-slate-950 text-rose-400 group-hover:bg-transparent group-hover:text-white transition-all duration-300 font-display">
            <span>Battle</span>
            <span class="text-xs">⚔️</span>
          </span>
        </button>
      </div>
    </nav>

    <!-- Mobile Nav Bar (bottom stick or compact secondary pill) -->
    <div class="md:hidden flex items-center justify-around mt-2 p-2 glass-panel rounded-xl border border-white/10 text-xs font-semibold">
      <router-link 
        to="/" 
        :class="[isCurrentRoute('Home') ? 'text-rose-400 font-bold' : 'text-slate-400']"
      >
        Explorer
      </router-link>
      <router-link 
        to="/pokedex" 
        :class="[isCurrentRoute('Keep') ? 'text-amber-400 font-bold' : 'text-slate-400']"
      >
        Collection ({{ caughtCount }})
      </router-link>
      <router-link 
        to="/battle" 
        :class="[isCurrentRoute('Battle') ? 'text-cyan-400 font-bold' : 'text-slate-400']"
      >
        Battle Arena
      </router-link>
      <router-link 
        to="/history" 
        :class="[isCurrentRoute('History') ? 'text-purple-400 font-bold' : 'text-slate-400']"
      >
        History
      </router-link>
    </div>
  </header>
</template>
