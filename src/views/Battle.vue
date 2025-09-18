<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePokemonStore } from "../store/pokemon.js";
import { getPokemonDetail } from "../services/pokeapi.js";

/* store & route */
const route = useRoute();
const router = useRouter();
const store  = usePokemonStore();
const caught = store.caughtSpeciesForBattle;

/* pilihan player & musuh */
const selectedId = ref(null);
const player = ref(null);        // {id,name,image,types,stats}
const enemy  = ref(null);        // {id,name,image,types,stats}
const loadingEnemy = ref(false);

/* hp & state fight */
const playerHP = ref(100);
const enemyHP  = ref(100);
const isFighting = ref(false);
const log = ref([]);

/* floating damages */
let seq = 0;
const floats = ref({ player: [], enemy: [] }); // {id,text,color}

/* result modal */
const resultModal = ref({ open:false, win:false, title:"", subtitle:"" });

/* --- TYPE EFFECTIVENESS (sederhana) --- */
const EFF = {
  fire: { grass: 1.6, ice: 1.6, bug: 1.4, steel: 1.6, water: 0.7, rock: 0.7, fire: 0.7, dragon: 0.7 },
  water:{ fire: 1.6, rock: 1.4, ground: 1.6, water: 0.7, grass: 0.7, dragon:0.7 },
  grass:{ water:1.6, ground:1.6, rock:1.4, fire:0.7, grass:0.7, poison:0.7, flying:0.7, bug:0.7, dragon:0.7, steel:0.7 },
  electric:{ water:1.6, flying:1.6, ground:0, grass:0.7, electric:0.7, dragon:0.7 },
  ground:{ fire:1.6, electric:1.6, rock:1.6, poison:1.4, bug:0.7, grass:0.7, flying:0 }, 
  rock:{ flying:1.6, bug:1.6, fire:1.4, ice:1.4, fighting:0.7, ground:0.7, steel:0.7 },
  flying:{ grass:1.6, bug:1.6, fighting:1.4, rock:0.7, electric:0.7, steel:0.7 },
  psychic:{ poison:1.6, fighting:1.6, steel:0.7, dark:0 },
  poison:{ grass:1.6, fairy:1.6, ground:0.7, rock:0.7, poison:0.7, ghost:0.7 },
  bug:{ psychic:1.6, dark:1.4, fighting:0.7, fire:0.7, flying:0.7, ghost:0.7, steel:0.7, poison:0.7, fairy:0.7 },
  ice:{ flying:1.6, grass:1.6, ground:1.6, dragon:1.6, fire:0.7, steel:0.7, water:0.7, ice:0.7 },
  dragon:{ dragon:1.6, steel:0.7, fairy:0 },
  dark:{ psychic:1.6, ghost:1.4, fairy:0.7, fighting:0.7, dark:0.7 },
  ghost:{ psychic:1.6, ghost:1.6, dark:0.7, normal:0 },
  steel:{ rock:1.6, ice:1.6, fairy:1.6, fire:0.7, water:0.7, electric:0.7, steel:0.7 },
  fairy:{ dragon:1.6, fighting:1.4, poison:0.7, steel:0.7, fire:0.7 },
  fighting:{ rock:1.6, ice:1.6, dark:1.6, normal:1.4, flying:0.7, psychic:0.7, bug:0.7, fairy:0.7, poison:0.7 },
  normal:{ rock:0.7, steel:0.7, ghost:0 },
};
const typeColors = {
  fire:"bg-red-100 text-red-700", water:"bg-blue-100 text-blue-700", grass:"bg-green-100 text-green-700",
  electric:"bg-yellow-100 text-yellow-700", ground:"bg-amber-100 text-amber-700", rock:"bg-stone-100 text-stone-700",
  flying:"bg-cyan-100 text-cyan-700", psychic:"bg-fuchsia-100 text-fuchsia-700", poison:"bg-violet-100 text-violet-700",
  bug:"bg-lime-100 text-lime-700", ice:"bg-sky-100 text-sky-700", dragon:"bg-indigo-100 text-indigo-700",
  dark:"bg-neutral-200 text-neutral-700", ghost:"bg-purple-100 text-purple-700", steel:"bg-slate-200 text-slate-700",
  fairy:"bg-pink-100 text-pink-700", fighting:"bg-orange-100 text-orange-700", normal:"bg-gray-100 text-gray-700",
};

/* util */
const cap = (s)=> (s ? s[0].toUpperCase()+s.slice(1) : "");
const rnd = (a,b)=> Math.floor(Math.random()*(b-a+1))+a;

/* on mount: preselect dari route */
onMounted(() => {
  const preset = Number(route.params.id);
  if (preset && caught.value.some(c => c.id === preset)) { selectedId.value = preset; lockPlayer(); }
});

/* locking player & fetch stats/types */
async function lockPlayer(){
  const base = caught.value.find(c => c.id === Number(selectedId.value));
  if (!base) return;
  const d = await getPokemonDetail(base.id);
  player.value = {
    id:d.id, name:d.name, image:d.image, types:d.types,
    stats: normStats(d.stats),
  };
  await pickEnemy();
}

async function pickEnemy(){
  loadingEnemy.value = true; enemy.value = null;
  try{
    const rid = Math.max(1, Math.floor(Math.random()*151)+1);
    const d = await getPokemonDetail(rid);
    enemy.value = { id:d.id, name:d.name, image:d.image, types:d.types, stats: normStats(d.stats) };
  } finally {
    loadingEnemy.value = false;
    resetHP(); log.value = [];
  }
}

function normStats(stats){
  // map ke object: hp, atk, def, spA, spD, spd (0..1 normalize kasar via 255)
  const get = (k) => (stats.find(s => s.name === k)?.value ?? 50) / 255;
  return {
    hp: 1, // hp dipaksa 1 (dipakai utk power overall, tapi bar selalu 100)
    atk: get("attack"),
    def: get("defense"),
    spA: get("special-attack"),
    spD: get("special-defense"),
    spd: get("speed"),
    overall(){ return (this.atk*0.9 + this.def*0.8 + this.spA*1.0 + this.spD*0.8 + this.spd*0.7) / 4.2; }
  };
}
function typeMult(attackerTypes, defenderTypes){
  // ambil multiplier terbaik dari semua type attacker terhadap semua defender
  let best = 1.0;
  for(const at of attackerTypes){
    const row = EFF[at] || {};
    let m = 1.0;
    for(const dt of defenderTypes){ m = Math.max(m, row[dt] ?? 1.0); }
    best = Math.max(best, m);
  }
  return best;
}

/* damage & skill system */
let guardP = false, guardE = false;      // guard aktif 1 serangan
let ultiCDP = 0,  ultiCDE = 0;           // cooldown simple

function resetHP(){ playerHP.value=100; enemyHP.value=100; guardP=false; guardE=false; ultiCDP=0; ultiCDE=0; }

/* floating text helper */
function pushFloat(side, text, color){
  const id = ++seq;
  floats.value[side].push({ id, text, color });
  setTimeout(()=>{ floats.value[side] = floats.value[side].filter(x=>x.id!==id); }, 900);
}

/* hit anim helper */
function shake(id){
  const el = document.getElementById(id);
  if(!el) return;
  el.classList.remove("animate-hit"); void el.offsetWidth; el.classList.add("animate-hit");
}

/* satu turn */
function startFight(){
  if (!player.value || !enemy.value) return;
  isFighting.value = true; log.value = [];

  const pName = cap(player.value.name);
  const eName = cap(enemy.value.name);

  const timer = setInterval(() => {
    // ==== Player turn ====
    const pSkill = pickSkill(ultiCDP);
    if (pSkill === "guard"){
      guardP = true;
      logIcon("player","guard",`${pName} is guarding!`);
      pushFloat("player","GUARD","text-yellow-600");
    } else if (pSkill === "ulti"){
      ultiCDP = 2;
      const hits = rnd(2,3);
      let total=0;
      for(let i=0;i<hits;i++){
        const dmg = calcDamage(player.value, enemy.value, false);
        total += dmg;
        applyDamage("enemy", dmg);
      }
      logIcon("player","ulti",`${pName} unleashes an Ultimate! (${hits} hits, ${total} dmg)`);
    } else {
      const dmg = calcDamage(player.value, enemy.value, false);
      applyDamage("enemy", dmg);
      logIcon("player","atk",`${pName} attacks for ${dmg} dmg`);
    }
    if (enemyHP.value<=0){ endFight(true); clearInterval(timer); return; }

    // ==== Enemy turn ====
    const eSkill = pickSkill(ultiCDE);
    if (eSkill === "guard"){
      guardE = true;
      logIcon("enemy","guard",`${eName} is guarding!`);
      pushFloat("enemy","GUARD","text-yellow-600");
    } else if (eSkill === "ulti"){
      ultiCDE = 2;
      const hits = rnd(2,3);
      let total=0;
      for(let i=0;i<hits;i++){
        const dmg = calcDamage(enemy.value, player.value, true);
        total += dmg;
        applyDamage("player", dmg);
      }
      logIcon("enemy","ulti",`${eName} bursts Ultimate! (${hits} hits, ${total} dmg)`);
    } else {
      const dmg = calcDamage(enemy.value, player.value, true);
      applyDamage("player", dmg);
      logIcon("enemy","atk",`${eName} attacks for ${dmg} dmg`);
    }
    if (playerHP.value<=0){ endFight(false); clearInterval(timer); return; }

    // cooldown tick
    if (ultiCDP>0) ultiCDP--; if (ultiCDE>0) ultiCDE--;
  }, 750);
}

function pickSkill(ultiCD){
  // 70% attack, 15% guard, 15% ulti (kalau cd=0), else fallback ke attack
  const r = Math.random();
  if (r < 0.15) return "guard";
  if (r < 0.30 && ultiCD===0) return "ulti";
  return "atk";
}

function calcDamage(attacker, defender, enemySide){
  // base random 8..16
  let base = rnd(8,16);
  // scale by stats
  const a = attacker.stats, d = defender.stats;
  const atkPower = (a.atk*0.7 + a.spA*1.0 + a.spd*0.3);
  const defPower = (d.def*0.8 + d.spD*0.8);
  const statScale = 0.8 + (atkPower - defPower); // bisa < atau > 1
  // type effectiveness
  const mult = typeMult(attacker.types, defender.types.map(t=>t));
  let dmg = Math.max(3, Math.round(base * Math.max(0.5, statScale) * mult));
  // critical kecil dari speed
  if (Math.random() < (0.05 + a.spd*0.1)) dmg = Math.round(dmg * 1.5);
  // guard
  if ((!enemySide && guardE) || (enemySide && guardP)) { dmg = Math.max(1, Math.round(dmg*0.6)); }
  return dmg;
}

function applyDamage(side, dmg){
  if (side==="enemy"){
    enemyHP.value = Math.max(0, enemyHP.value - dmg);
    pushFloat("enemy", `-${dmg}`, "text-red-600");
    shake("img-enemy");
    guardE = false; // guard consumed
  } else {
    playerHP.value = Math.max(0, playerHP.value - dmg);
    pushFloat("player", `-${dmg}`, "text-red-600");
    shake("img-player");
    guardP = false;
  }
}

function endFight(win){
  isFighting.value = false;
  store.noteBattleResult(win ? "player" : "enemy");
  resultModal.value = {
    open: true, win,
    title: win ? "You Win!" : "You Lose...",
    subtitle: win ? "Good job! Lanjut lawan lain?" : "Tetap semangat! Coba kombinasi lain.",
  };
}
function playAgain(){ resultModal.value.open=false; pickEnemy(); }
function closeModal(){ resultModal.value.open=false; }

/* log helper dengan ikon & warna enemy merah */
function logIcon(side, kind, text){
  const icon = kind==="atk" ? "/assets/stats/attack.png"
             : kind==="guard" ? "/assets/stats/defense.png"
             : "/assets/stats/special-attack.png";
  log.value.push({ side, icon, text });
}
const winStreak = computed(() => store.state.battle.winStreak);
</script>

<template>
  <div class="min-h-screen bg-[#E9EFFA]">
    <div class="mx-5 lg:mx-24 py-6">
      <div class="flex items-center justify-between mb-6">
        <img src="/assets/pokemon-logo.png" class="h-8 cursor-pointer" @click="router.push({name:'Home'})" />
        <div class="text-sm text-slate-700">
          Win: <b>{{ winStreak }}</b>
        </div>
      </div>

      <!-- STEP: pilih -->
      <div v-if="!player" class="space-y-6">
        <h2 class="text-xl font-bold">Pilih Pokémon milikmu</h2>
        <div v-if="caught.length===0" class="text-slate-500">Kamu belum punya Pokémon. Tangkap dulu dari Home.</div>
        <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="c in caught" :key="c.id"
              :class="['cursor-pointer rounded-2xl bg-white ring-1 ring-black/5 shadow p-4 flex items-center gap-4',
                       selectedId===c.id ? 'outline outline-2 outline-yellow-400' : 'hover:shadow-lg']"
              @click="selectedId=c.id">
            <img :src="c.image" :alt="c.name" class="h-20" />
            <div class="min-w-0">
              <div class="text-[12px] tracking-[0.22em] text-gray-400">{{ String(c.id).padStart(4,'0') }}</div>
              <div class="text-lg font-semibold capitalize truncate">{{ c.name }}</div>
            </div>
          </li>
        </ul>

        <div class="flex items-center gap-3">
          <button class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab font-semibold"
                  :disabled="!selectedId" @click="lockPlayer">Lock Pokémon</button>
          <button class="rounded-xl bg-rose-500 text-white px-5 py-2 hover:bg-rose-600"
                  :disabled="caught.length===0"
                  @click="selectedId=caught[Math.floor(Math.random()*caught.length)].id; lockPlayer()">
            Random
          </button>
        </div>
      </div>

      <!-- ARENA -->
      <div v-else class="grid gap-8 lg:grid-cols-2">
        <!-- PLAYER -->
        <div class="rounded-2xl bg-white p-6 ring-1 ring-black/5 relative overflow-hidden">
          <div class="flex items-center justify-between mb-2">
            <div class="font-bold text-2xl capitalize">{{ player.name }}</div>
            <div class="flex gap-2">
              <span v-for="t in player.types" :key="t" class="px-2 py-0.5 rounded text-xs font-semibold"
                    :class="typeColors[t] || 'bg-gray-100 text-gray-700'">{{ t }}</span>
            </div>
          </div>

          <!-- stats bar tanpa angka -->
          <div class="grid grid-cols-2 gap-2 text-xs text-slate-500 mb-3">
            <div class="flex items-center gap-2"><span>Attack</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-yellow-400 rounded" :style="{width: (player.stats.atk*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Defense</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-green-400 rounded" :style="{width: (player.stats.def*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Sp.Atk</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-yellow-400 rounded" :style="{width: (player.stats.spA*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Sp.Def</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-green-400 rounded" :style="{width: (player.stats.spD*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Speed</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-blue-400 rounded" :style="{width: (player.stats.spd*100)+'%'}"></div></div></div>
          </div>

          <!-- HP -->
          <div class="h-2 bg-slate-100 rounded">
            <div class="h-2 bg-green-500 rounded transition-all duration-500" :style="{ width: playerHP + '%' }"></div>
          </div>
          <div class="absolute top-3 right-3 text-sm text-slate-600">HP: <b>100</b></div>

          <!-- Image + float -->
          <div class="relative h-44 grid place-items-center my-3">
            <img :id="'img-player'" :src="player.image" class="h-44 select-none" />
            <div class="absolute inset-0 pointer-events-none">
              <div v-for="f in floats.player" :key="f.id" class="absolute left-1/2 top-10 -translate-x-1/2 animate-floatUp font-extrabold"
                   :class="f.color">{{ f.text }}</div>
            </div>
          </div>
        </div>

        <!-- ENEMY -->
        <div class="rounded-2xl bg-white p-6 ring-1 ring-black/5 relative overflow-hidden">
          <div class="flex items-center justify-between mb-2">
            <div class="font-bold text-2xl capitalize text-rose-600">
              {{ enemy ? enemy.name : '???' }}
            </div>
            <div class="flex gap-2" v-if="enemy">
              <span v-for="t in enemy.types" :key="t" class="px-2 py-0.5 rounded text-xs font-semibold"
                    :class="typeColors[t] || 'bg-gray-100 text-gray-700'">{{ t }}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs text-slate-500 mb-3" v-if="enemy">
            <div class="flex items-center gap-2"><span>Attack</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-yellow-400 rounded" :style="{width: (enemy.stats.atk*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Defense</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-green-400 rounded" :style="{width: (enemy.stats.def*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Sp.Atk</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-yellow-400 rounded" :style="{width: (enemy.stats.spA*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Sp.Def</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-green-400 rounded" :style="{width: (enemy.stats.spD*100)+'%'}"></div></div></div>
            <div class="flex items-center gap-2"><span>Speed</span><div class="h-1.5 bg-slate-100 rounded w-full"><div class="h-1.5 bg-blue-400 rounded" :style="{width: (enemy.stats.spd*100)+'%'}"></div></div></div>
          </div>

          <div class="h-2 bg-slate-100 rounded">
            <div class="h-2 bg-rose-500 rounded transition-all duration-500" :style="{ width: enemyHP + '%' }"></div>
          </div>
          <div class="absolute top-3 right-3 text-sm text-slate-600">HP: <b>100</b></div>

          <div class="relative h-44 grid place-items-center my-3">
            <img v-if="enemy && !loadingEnemy" :id="'img-enemy'" :src="enemy.image" class="h-44 select-none" />
            <div v-else class="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 ring-1 ring-black/5 shadow-chip">
              <img src="/assets/pokeloading.png" class="w-5 h-5 animate-spinSlow" alt="" />
              Loading enemy…
            </div>
            <div class="absolute inset-0 pointer-events-none">
              <div v-for="f in floats.enemy" :key="f.id" class="absolute left-1/2 top-10 -translate-x-1/2 animate-floatUp font-extrabold"
                   :class="f.color">{{ f.text }}</div>
            </div>
          </div>
        </div>

        <!-- Controls + Log -->
        <div class="lg:col-span-2 rounded-2xl bg-white p-6 ring-1 ring-black/5">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <button class="rounded-xl bg-rose-500 text-white px-5 py-2 hover:bg-rose-600"
                    :disabled="isFighting || loadingEnemy" @click="startFight">Start Battle</button>
            <button class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab"
                    :disabled="isFighting || loadingEnemy" @click="pickEnemy">Random Enemy</button>
            <button class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab"
                    :disabled="isFighting" @click="player=null; enemy=null; selectedId=null">Change Pokémon</button>
          </div>

          <div>
            <div class="font-semibold mb-2">Battle Log</div>
            <ul class="space-y-1 min-h-[84px]">
              <li v-for="(l,i) in log" :key="i" :class="l.side==='enemy' ? 'text-rose-600' : 'text-slate-800'">
                <img :src="l.icon" class="w-4 h-4 inline-block align-[-2px] mr-1" />
                <span>{{ l.text }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Result Modal -->
    <div v-if="resultModal.open" class="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm grid place-items-center p-4">
      <div class="bg-white rounded-2xl shadow-panel w-full max-w-md p-6 text-center">
        <img :src="resultModal.win ? '/assets/pokecatch.png' : '/assets/pokesmall.png'" class="w-14 h-14 mx-auto mb-3" />
        <div class="text-2xl font-extrabold mb-1">{{ resultModal.title }}</div>
        <div class="text-slate-600 mb-5">{{ resultModal.subtitle }}</div>
        <div class="flex justify-center gap-3">
          <button class="rounded-xl bg-white px-5 py-2 ring-1 ring-black/5 hover:bg-tab" @click="closeModal">Close</button>
          <button class="rounded-xl bg-rose-500 text-white px-5 py-2 hover:bg-rose-600" @click="playAgain">Fight Again</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes hitShake {
  0% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(3px); }
  100% { transform: translateX(0); }
}
.animate-hit { animation: hitShake .5s ease-in-out; }

@keyframes floatUp {
  0% { opacity: 0; transform: translate(-50%, 10px) scale(0.95); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translate(-50%, -30px) scale(1); }
}
.animate-floatUp { animation: floatUp .9s ease-out; }
</style>
