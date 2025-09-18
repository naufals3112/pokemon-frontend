import axios from "axios";
const api = axios.create({ baseURL: "https://pokeapi.co/api/v2" });

function normalizeDetail(raw) {
  return {
    id: raw.id,
    name: raw.name,
    types: raw.types.map((t) => t.type.name),
    abilities: raw.abilities.map((a) => a.ability.name),
    stats: raw.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    moves: raw.moves.map((m) => m.move.name),
    base_experience: raw.base_experience,
    height: raw.height,
    weight: raw.weight,
    image:
      raw.sprites?.other?.["official-artwork"]?.front_default ||
      raw.sprites?.front_default ||
      "",
  };
}

export async function getPokemonDetail(nameOrId) {
  const { data } = await api.get(`/pokemon/${nameOrId}`);
  return normalizeDetail(data);
}

export async function getPokemonList(limit = 21, offset = 0) {
  const { data } = await api.get(`/pokemon`, { params: { limit, offset } });
  return data.results.map((p) => {
    const id = Number(p.url.replace(/\/$/, "").split("/").pop());
    return {
      id,
      name: p.name,
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });
}

export const formatId = (id) => String(id).padStart(4, "0");
