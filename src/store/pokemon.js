import { reactive, computed } from "vue";
import { getPokemonList, getPokemonDetail } from "../services/pokeapi.js";

/* LS helpers */
const LS_V2   = "caught_entries_v2";
const LS_V1   = "caught_pokemons";
const LS_HIST = "caught_history_v1";

const loadJson = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || ""); return v ?? fb; } catch { return fb; } };
const saveJson = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const artUrl = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

function migrateFromV1() {
  const arr = loadJson(LS_V1, []);
  if (!Array.isArray(arr)) return [];
  const now = Date.now();
  return arr.map((id) => ({ id: Number(id), name: `pokemon-${id}`, image: artUrl(id), nickname: "", ts: now }));
}

/* STATE */
const state = reactive({
  list: [], offset: 0, limit: 21, loadingList: false,
  selectedDetail: null, loadingDetail: false,

  caughtEntries: loadJson(LS_V2, null) ?? migrateFromV1(),
  history: loadJson(LS_HIST, []),

  battle: {
    player: null, enemy: null, log: [], result: null,
    winStreak: 0, // ⬅ counter kemenangan beruntun
  },

  // modal tangkap
  catchModal: { open: false, step: "loading", pokemon: null },
});
saveJson(LS_V2, state.caughtEntries);

/* LIST & DETAIL */
export async function loadList() {
  if (state.loadingList) return;
  state.loadingList = true;
  try {
    const items = await getPokemonList(state.limit, state.offset);
    state.list.push(...items); state.offset += state.limit;
  } finally { state.loadingList = false; }
}
export async function loadDetail(id) {
  state.loadingDetail = true;
  try { state.selectedDetail = await getPokemonDetail(id); return state.selectedDetail; }
  finally { state.loadingDetail = false; }
}

/* CATCH SYSTEM */
export const isCaught = (id) => state.caughtEntries.some(e => e.id === Number(id));
export function openCatch(pokemon) {
  state.catchModal.open = true; state.catchModal.step = "loading"; state.catchModal.pokemon = pokemon;
  setTimeout(() => { state.catchModal.step = Math.random() < 0.65 ? "nickname" : "fail"; }, 900);
}
export function closeCatch(){ state.catchModal.open = false; state.catchModal.pokemon = null; state.catchModal.step = "loading"; }
export function confirmCatch(id, nickname="") {
  id = Number(id);
  const fromDetail = state.selectedDetail?.id === id ? state.selectedDetail : state.list.find(p => p.id === id);
  const entry = {
    id,
    name: fromDetail?.name || state.catchModal.pokemon?.name || `pokemon-${id}`,
    image: fromDetail?.image || state.catchModal.pokemon?.image || artUrl(id),
    nickname: (nickname || "").trim(),
    ts: Date.now(),
  };
  state.caughtEntries.push(entry);
  state.history.push({ type:"catch", id, name:entry.name, nickname:entry.nickname, image:entry.image, ts:entry.ts });
  saveJson(LS_V2, state.caughtEntries); saveJson(LS_HIST, state.history);
  state.catchModal.step = "done";
}
export function toggleCatch(id) {
  id = Number(id); if (!isCaught(id)) return;
  const removed = state.caughtEntries.filter(e => e.id === id);
  const name = removed[0]?.name || `pokemon-${id}`;
  const img  = removed[0]?.image || artUrl(id);
  state.caughtEntries = state.caughtEntries.filter(e => e.id !== id);
  state.history.push({ type:"release", id, name, qty: removed.length, image: img, ts: Date.now() });
  saveJson(LS_V2, state.caughtEntries); saveJson(LS_HIST, state.history);
}

/* KEEP */
export const keepGroups = computed(() => {
  const map = new Map();
  for (const e of state.caughtEntries) {
    if (!map.has(e.id)) map.set(e.id, { id:e.id, name:e.name, image:e.image, nicknames:[] });
    if (e.nickname) map.get(e.id).nicknames.push(e.nickname);
  }
  return [...map.values()];
});
export function removeGroup(id) {
  id = Number(id); if (!isCaught(id)) return;
  const removed = state.caughtEntries.filter(e => e.id === id);
  const name = removed[0]?.name || `pokemon-${id}`;
  const img  = removed[0]?.image || artUrl(id);
  state.caughtEntries = state.caughtEntries.filter(e => e.id !== id);
  state.history.push({ type:"release", id, name, qty: removed.length, image: img, ts: Date.now() });
  saveJson(LS_V2, state.caughtEntries); saveJson(LS_HIST, state.history);
}
export const caughtSpeciesForBattle = computed(() => {
  const uniq = new Map();
  for (const e of state.caughtEntries) if (!uniq.has(e.id)) uniq.set(e.id, { id:e.id, name:e.name, image:e.image });
  return [...uniq.values()];
});
export const caughtCount = computed(() => new Set(state.caughtEntries.map(e => e.id)).size);

/* HISTORY */
export const historyOrdered = computed(() => [...state.history].sort((a,b)=>b.ts-a.ts));
export function clearHistory(){ state.history = []; saveJson(LS_HIST, state.history); }

/* BATTLE helper (counter kemenangan) */
export function noteBattleResult(result){
  if (result === "player") state.battle.winStreak += 1;
  else state.battle.winStreak = 0;
}
export function resetBattle(){
  state.battle = { player:null, enemy:null, log:[], result:null, winStreak: state.battle.winStreak };
}

/* (opsional legacy) startBattle — tidak dipakai di UI baru */
export function startBattle(playerId){
  resetBattle();
  const f = state.list.find(p=>p.id===Number(playerId)) || { id:Number(playerId), name:`pokemon-${playerId}`, image: artUrl(playerId) };
  const pool = state.list.filter(p=>p.id!==f.id);
  const enemy = pool[Math.floor(Math.random()*pool.length)] || { id:1, name:"bulbasaur", image: artUrl(1) };
  state.battle.player = f; state.battle.enemy = enemy;
  state.battle.log = [`Battle started between ${cap(f.name)} and ${cap(enemy.name)}.`];
}
export function usePokemonStore(){
  return {
    state,
    loadList, loadDetail,
    isCaught, openCatch, closeCatch, confirmCatch, toggleCatch,
    keepGroups, removeGroup, caughtSpeciesForBattle,
    historyOrdered, clearHistory,
    startBattle, resetBattle, noteBattleResult,
    battleLog: computed(()=>state.battle.log),
    caughtCount,
  };
}
