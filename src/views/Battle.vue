<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { getPokemonDetail } from "../services/pokeapi.js";
import Navbar from "../components/Navbar.vue";

const route = useRoute();
const router = useRouter();
const store = usePokemonStore();

const caught = computed(() => store.caughtSpeciesForBattle.value ?? store.caughtSpeciesForBattle);

/* Selections */
const selectedId = ref(null);
const player = ref(null);
const enemy = ref(null);
const loadingEnemy = ref(false);

/* HP & Fight state */
const playerHP = ref(100);
const enemyHP = ref(100);
const isFighting = ref(false);
const log = ref([]);

/* Floating damage popups */
let seq = 0;
const floats = ref({ player: [], enemy: [] });

/* Result Modal */
const resultModal = ref({ open: false, win: false, title: "", subtitle: "" });

/* Type Effectiveness Matrix */
const EFF = {
  fire: { grass: 1.6, ice: 1.6, bug: 1.4, steel: 1.6, water: 0.7, rock: 0.7, fire: 0.7, dragon: 0.7 },
  water: { fire: 1.6, rock: 1.4, ground: 1.6, water: 0.7, grass: 0.7, dragon: 0.7 },
  grass: { water: 1.6, ground: 1.6, rock: 1.4, fire: 0.7, grass: 0.7, poison: 0.7, flying: 0.7, bug: 0.7, dragon: 0.7, steel: 0.7 },
  electric: { water: 1.6, flying: 1.6, ground: 0, grass: 0.7, electric: 0.7, dragon: 0.7 },
  ground: { fire: 1.6, electric: 1.6, rock: 1.6, poison: 1.4, bug: 0.7, grass: 0.7, flying: 0 },
  rock: { flying: 1.6, bug: 1.6, fire: 1.4, ice: 1.4, fighting: 0.7, ground: 0.7, steel: 0.7 },
  flying: { grass: 1.6, bug: 1.6, fighting: 1.4, rock: 0.7, electric: 0.7, steel: 0.7 },
  psychic: { poison: 1.6, fighting: 1.6, steel: 0.7, dark: 0 },
  poison: { grass: 1.6, fairy: 1.6, ground: 0.7, rock: 0.7, poison: 0.7, ghost: 0.7 },
  bug: { psychic: 1.6, dark: 1.4, fighting: 0.7, fire: 0.7, flying: 0.7, ghost: 0.7, steel: 0.7, poison: 0.7, fairy: 0.7 },
  ice: { flying: 1.6, grass: 1.6, ground: 1.6, dragon: 1.6, fire: 0.7, steel: 0.7, water: 0.7, ice: 0.7 },
  dragon: { dragon: 1.6, steel: 0.7, fairy: 0 },
  dark: { psychic: 1.6, ghost: 1.4, fairy: 0.7, fighting: 0.7, dark: 0.7 },
  ghost: { psychic: 1.6, ghost: 1.6, dark: 0.7, normal: 0 },
  steel: { rock: 1.6, ice: 1.6, fairy: 1.6, fire: 0.7, water: 0.7, electric: 0.7, steel: 0.7 },
  fairy: { dragon: 1.6, fighting: 1.4, poison: 0.7, steel: 0.7, fire: 0.7 },
  fighting: { rock: 1.6, ice: 1.6, dark: 1.6, normal: 1.4, flying: 0.7, psychic: 0.7, bug: 0.7, fairy: 0.7, poison: 0.7 },
  normal: { rock: 0.7, steel: 0.7, ghost: 0 },
};

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

onMounted(() => {
  const preset = Number(route.params.id);
  if (preset && caught.value.some((c) => c.id === preset)) {
    selectedId.value = preset;
    lockPlayer();
  }
});

async function lockPlayer() {
  const base = caught.value.find((c) => c.id === Number(selectedId.value));
  if (!base) return;
  const d = await getPokemonDetail(base.id);
  player.value = {
    id: d.id,
    name: d.name,
    image: d.image,
    types: d.types,
    stats: normStats(d.stats),
  };
  await pickEnemy();
}

async function pickEnemy() {
  loadingEnemy.value = true;
  enemy.value = null;
  try {
    const rid = Math.max(1, Math.floor(Math.random() * 151) + 1);
    const d = await getPokemonDetail(rid);
    enemy.value = { id: d.id, name: d.name, image: d.image, types: d.types, stats: normStats(d.stats) };
  } finally {
    loadingEnemy.value = false;
    resetHP();
    log.value = [];
  }
}

function normStats(stats) {
  const get = (k) => (stats.find((s) => s.name === k)?.value ?? 50) / 255;
  return {
    hp: 1,
    atk: get("attack"),
    def: get("defense"),
    spA: get("special-attack"),
    spD: get("special-defense"),
    spd: get("speed"),
  };
}

function resetHP() {
  playerHP.value = 100;
  enemyHP.value = 100;
  isFighting.value = false;
  floats.value = { player: [], enemy: [] };
}

/* Combat Logic */
function calcMultiplier(atkTypes, defTypes) {
  let m = 1;
  for (const a of atkTypes || []) {
    for (const d of defTypes || []) {
      const v = EFF[a]?.[d];
      if (v !== undefined) m *= v;
    }
  }
  return Number(m.toFixed(2));
}

function pushFloat(target, text, color = "text-rose-400") {
  const id = ++seq;
  floats.value[target].push({ id, text, color });
  setTimeout(() => {
    floats.value[target] = floats.value[target].filter((x) => x.id !== id);
  }, 1000);
}

function addLog(msg, type = "info") {
  log.value.unshift({ msg, type, ts: new Date().toLocaleTimeString() });
}

async function executeTurn(moveType) {
  if (isFighting.value || playerHP.value <= 0 || enemyHP.value <= 0) return;
  isFighting.value = true;

  const p = player.value;
  const e = enemy.value;

  // 1. Player Attacks Enemy
  const mult = calcMultiplier(p.types, e.types);
  let baseDmg = rnd(12, 22) + Math.round((p.stats.atk - e.stats.def) * 10);
  let finalDmg = Math.max(5, Math.round(baseDmg * mult));

  enemyHP.value = Math.max(0, enemyHP.value - finalDmg);
  
  let effText = mult > 1 ? " (SUPER EFFECTIVE!)" : mult < 1 ? " (Not very effective...)" : "";
  pushFloat("enemy", `-${finalDmg}${effText}`, mult > 1 ? "text-yellow-300" : "text-rose-400");
  addLog(`${cap(p.name)} dealt ${finalDmg} DMG to ${cap(e.name)}${effText}`, "player");

  if (enemyHP.value <= 0) {
    store.noteBattleResult("player");
    resultModal.value = {
      open: true,
      win: true,
      title: "VICTORY!",
      subtitle: `Your ${cap(p.name)} defeated wild ${cap(e.name)}! Win Streak: ${store.state.battle?.winStreak}`,
    };
    isFighting.value = false;
    return;
  }

  // Delay turn
  await new Promise((r) => setTimeout(r, 800));

  // 2. Enemy Counter-attacks Player
  const eMult = calcMultiplier(e.types, p.types);
  let eBaseDmg = rnd(10, 20) + Math.round((e.stats.atk - p.stats.def) * 10);
  let eFinalDmg = Math.max(4, Math.round(eBaseDmg * eMult));

  playerHP.value = Math.max(0, playerHP.value - eFinalDmg);
  pushFloat("player", `-${eFinalDmg}`, "text-rose-500");
  addLog(`Wild ${cap(e.name)} counter-attacked for ${eFinalDmg} DMG!`, "enemy");

  if (playerHP.value <= 0) {
    store.noteBattleResult("enemy");
    resultModal.value = {
      open: true,
      win: false,
      title: "DEFEATED!",
      subtitle: `Your ${cap(p.name)} fainted in battle against ${cap(e.name)}.`,
    };
  }

  isFighting.value = false;
}

function catchEnemy() {
  resultModal.value.open = false;
  if (enemy.value) {
    store.openCatch({
      id: enemy.value.id,
      name: enemy.value.name,
      image: enemy.value.image,
    });
  }
}

function getHpColor(hp) {
  if (hp > 50) return "bg-emerald-500 shadow-emerald-500/50";
  if (hp > 20) return "bg-yellow-400 shadow-yellow-400/50";
  return "bg-rose-500 shadow-rose-500/50";
}
</script>

<template>
  <div class="min-h-screen pb-16">
    <Navbar />

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
      
      <!-- HEADER BANNER -->
      <div class="glass-panel rounded-3xl p-6 mb-6 border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold mb-1">
            <span>⚔️ STADIUM BATTLE ARENA</span>
          </div>
          <h1 class="font-display text-3xl font-black text-white">Pokémon Duel Arena</h1>
        </div>

        <div class="flex items-center gap-4">
          <div class="bg-slate-900/80 px-4 py-2 rounded-2xl border border-white/10 text-center">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Win Streak</span>
            <span class="text-xl font-display font-black text-amber-400">🔥 {{ store.state.battle?.winStreak || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- SELECTION SCREEN (If player not locked yet) -->
      <div v-if="!player" class="glass-panel rounded-3xl p-8 border border-white/10 max-w-2xl mx-auto text-center">
        <h2 class="font-display text-2xl font-black text-white">Choose Your Fighter</h2>
        <p class="text-sm text-slate-400 mt-1 mb-6">Pilih salah satu Pokémon dari koleksi yang sudah kamu tangkap.</p>

        <div v-if="caught.length === 0" class="py-8">
          <p class="text-slate-400">Belum ada Pokémon tertangkap. Tangkap Pokémon terlebih dahulu di Explorer!</p>
          <button @click="router.push('/')" class="mt-4 px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm">
            Go to Explorer
          </button>
        </div>

        <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <button
            v-for="c in caught"
            :key="c.id"
            @click="selectedId = c.id; lockPlayer()"
            class="group p-4 rounded-2xl glass-card border border-white/10 hover:border-amber-400/50 flex flex-col items-center transition duration-200"
          >
            <img :src="c.image" :alt="c.name" class="w-20 h-20 object-contain drop-shadow-md group-hover:scale-110 transition duration-300" />
            <span class="mt-2 font-display font-extrabold text-white text-sm capitalize group-hover:text-amber-400">
              {{ c.name }}
            </span>
          </button>
        </div>
      </div>

      <!-- BATTLE ARENA (When player is locked) -->
      <div v-else class="space-y-6">
        
        <!-- ARENA STAGE CONTAINER -->
        <div class="relative glass-panel rounded-3xl p-6 sm:p-10 border border-white/10 overflow-hidden shadow-2xl">
          <!-- Ambient Background Orbs -->
          <div class="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
          <div class="absolute -bottom-32 -right-32 w-80 h-80 bg-rose-600/20 rounded-full blur-[100px] pointer-events-none"></div>

          <div class="grid lg:grid-cols-2 gap-8 items-center relative z-10">
            
            <!-- PLAYER SIDE -->
            <div class="relative glass-card rounded-3xl p-6 border border-emerald-500/30 flex flex-col items-center">
              <span class="self-start px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-black">
                YOUR POKÉMON
              </span>

              <div class="relative my-4">
                <!-- Floating Damage Numbers -->
                <div 
                  v-for="f in floats.player" 
                  :key="f.id" 
                  class="absolute -top-6 left-1/2 -translate-x-1/2 font-display font-black text-2xl animate-damageFloat pointer-events-none z-30"
                  :class="f.color"
                >
                  {{ f.text }}
                </div>

                <img 
                  :src="player.image" 
                  :alt="player.name" 
                  class="w-48 h-48 object-contain drop-shadow-poke animate-float"
                  :class="{ 'brightness-50 grayscale': playerHP <= 0 }"
                />
              </div>

              <h3 class="font-display text-2xl font-black text-white capitalize">{{ player.name }}</h3>

              <!-- HP Gauge Bar -->
              <div class="w-full mt-3 space-y-1">
                <div class="flex justify-between text-xs font-extrabold">
                  <span class="text-slate-400">HP Status</span>
                  <span class="text-white font-mono">{{ playerHP }} / 100</span>
                </div>
                <div class="h-4 w-full bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div 
                    class="h-full rounded-full transition-all duration-500"
                    :class="getHpColor(playerHP)"
                    :style="{ width: `${playerHP}%` }"
                  ></div>
                </div>
              </div>
            </div>

            <!-- VS BADGE CENTER (Floating between sides on desktop) -->
            <div class="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-slate-950 border-2 border-amber-400 items-center justify-center font-display font-black text-xl text-yellow-400 shadow-xl">
              VS
            </div>

            <!-- ENEMY SIDE -->
            <div class="relative glass-card rounded-3xl p-6 border border-rose-500/30 flex flex-col items-center">
              <div class="w-full flex items-center justify-between">
                <span class="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-black">
                  WILD ENEMY
                </span>
                
                <button 
                  @click="pickEnemy" 
                  :disabled="isFighting"
                  class="text-xs text-slate-400 hover:text-white transition font-semibold"
                >
                  🔄 Reroll Opponent
                </button>
              </div>

              <div class="relative my-4">
                <!-- Floating Damage Numbers -->
                <div 
                  v-for="f in floats.enemy" 
                  :key="f.id" 
                  class="absolute -top-6 left-1/2 -translate-x-1/2 font-display font-black text-2xl animate-damageFloat pointer-events-none z-30"
                  :class="f.color"
                >
                  {{ f.text }}
                </div>

                <div v-if="loadingEnemy" class="w-48 h-48 flex items-center justify-center">
                  <div class="w-12 h-12 rounded-full border-4 border-rose-500/20 border-t-rose-500 animate-spin"></div>
                </div>
                <img 
                  v-else
                  :src="enemy?.image" 
                  :alt="enemy?.name" 
                  class="w-48 h-48 object-contain drop-shadow-poke animate-float"
                  :class="{ 'brightness-50 grayscale': enemyHP <= 0 }"
                />
              </div>

              <h3 class="font-display text-2xl font-black text-white capitalize">{{ enemy?.name || 'Wild Pokémon' }}</h3>

              <!-- HP Gauge Bar -->
              <div class="w-full mt-3 space-y-1">
                <div class="flex justify-between text-xs font-extrabold">
                  <span class="text-slate-400">HP Status</span>
                  <span class="text-white font-mono">{{ enemyHP }} / 100</span>
                </div>
                <div class="h-4 w-full bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div 
                    class="h-full rounded-full transition-all duration-500"
                    :class="getHpColor(enemyHP)"
                    :style="{ width: `${enemyHP}%` }"
                  ></div>
                </div>
              </div>
            </div>

          </div>

          <!-- BATTLE CONTROL BUTTONS -->
          <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              @click="executeTurn('attack')"
              :disabled="isFighting || playerHP <= 0 || enemyHP <= 0"
              class="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 hover:from-rose-600 hover:to-red-700 text-white font-display font-black text-base transition-all duration-200 shadow-xl shadow-rose-500/25 disabled:opacity-50"
            >
              <span>⚔️ EXECUTE ATTACK</span>
            </button>

            <button
              @click="player = null; selectedId = null;"
              class="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition border border-white/10"
            >
              Change Pokémon
            </button>
          </div>
        </div>

        <!-- ARCADE BATTLE LOG CONSOLE -->
        <div class="glass-panel rounded-3xl p-6 border border-white/10">
          <h4 class="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Battle Action Log
          </h4>

          <div class="bg-slate-950/90 rounded-2xl p-4 font-mono text-xs max-h-40 overflow-y-auto space-y-2 border border-white/5">
            <p v-if="log.length === 0" class="text-slate-500 italic">Select attack to start turn-based battle...</p>
            <div 
              v-for="(l, idx) in log" 
              :key="idx"
              class="flex items-center gap-3"
              :class="l.type === 'player' ? 'text-emerald-400' : 'text-rose-400'"
            >
              <span class="text-slate-600 text-[10px]">{{ l.ts }}</span>
              <span>{{ l.msg }}</span>
            </div>
          </div>
        </div>

      </div>

      <!-- BATTLE RESULT MODAL -->
      <Transition name="fade">
        <div v-if="resultModal.open" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div class="glass-card rounded-3xl p-8 max-w-md w-full text-center border border-white/10 shadow-2xl">
            <div 
              class="w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 text-3xl font-display font-black"
              :class="resultModal.win ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'"
            >
              {{ resultModal.win ? '🏆' : '💀' }}
            </div>

            <h2 class="text-3xl font-display font-black text-white">{{ resultModal.title }}</h2>
            <p class="mt-2 text-sm text-slate-300">{{ resultModal.subtitle }}</p>

            <div class="mt-6 space-y-3">
              <button 
                v-if="resultModal.win"
                @click="catchEnemy"
                class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-display font-extrabold text-sm shadow-lg shadow-amber-500/20"
              >
                🎯 Catch {{ cap(enemy?.name) }} Now!
              </button>

              <button 
                @click="resetHP(); resultModal.open = false; pickEnemy()"
                class="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition border border-white/10"
              >
                Rematch Next Battle
              </button>
            </div>
          </div>
        </div>
      </Transition>

    </main>
  </div>
</template>
