<script setup>
defineProps({
  pokemon: {
    type: Object,
    required: true,
    // { id:number, name:string, image:string }
  },
})
</script>

<template>
  <article
    class="group relative overflow-hidden rounded-2xl bg-white/85 backdrop-blur-md
           ring-1 ring-black/5 shadow-[0_8px_30px_rgba(0,0,0,.08)]
           transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(0,0,0,.12)]">

    <!-- Pokéball dekor kanan -->
    <div
      class="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 w-48 opacity-20
             transition-all duration-500 group-hover:opacity-30 group-hover:rotate-[-8deg]">
      <img src="/assets/poke-shadow.png" alt="" class="w-full h-full" />
    </div>

    <div class="relative z-10 flex items-center gap-6 p-6">
      <!-- Gambar Pokémon -->
      <img
        :src="pokemon.image"
        :alt="pokemon.name"
        class="h-28 w-28 object-contain drop-shadow-md
               transition-transform duration-500 ease-out
               group-hover:translate-x-0.5 group-hover:scale-[1.03]
               group-hover:animate-[float_3s_ease-in-out_infinite]" />

      <div>
        <!-- Nomor: berubah kuning saat hover -->
        <div
          class="text-[13px] tracking-[0.22em] font-semibold text-gray-400
                 transition-colors duration-300 group-hover:text-yellow-400"
          style="will-change: color">
          {{ String(pokemon.id).padStart(4, '0') }}
        </div>

        <h3 class="mt-1 text-2xl font-semibold text-slate-900">
          {{ pokemon.name }}
        </h3>
      </div>
    </div>
  </article>
</template>

<style>
@keyframes float {
  0%   { transform: translateY(0) }
  50%  { transform: translateY(-4px) }
  100% { transform: translateY(0) }
}
</style>
