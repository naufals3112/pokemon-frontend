<script setup>
defineProps({
  pokemons: { type: Array, required: true },
})
</script>

<template>
  <!-- 3 kolom di layar besar, minimal markup: ul > li -->
  <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="p in pokemons" :key="p.id"
        class="group relative overflow-hidden rounded-2xl bg-white/85 backdrop-blur-md
               ring-1 ring-black/5 shadow-[0_8px_30px_rgba(0,0,0,.08)]
               transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(0,0,0,.12)]">

      <!-- Pokéball dekor kanan (lebih besar seperti contoh) -->
      <img src="/assets/poke-shadow.png" alt="" aria-hidden="true"
           class="pointer-events-none select-none absolute -right-10 top-1/2 w-56 -translate-y-1/2 opacity-25
                  transition duration-500 group-hover:opacity-35" />

      <!-- Konten kartu -->
      <div class="flex items-center gap-6 p-6">
        <img :src="p.image" :alt="p.name"
             class="h-32 w-32 object-contain drop-shadow-md
                    transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:scale-[1.03]" />

        <div class="min-w-0">
          <!-- Nomor: abu-abu → kuning saat hover -->
          <div class="text-[13px] tracking-[0.22em] font-semibold text-gray-400
                      transition-colors duration-300 group-hover:text-yellow-400">
            {{ String(p.id).padStart(4, '0') }}
          </div>
          <h3 class="mt-1 text-2xl font-semibold text-slate-900 truncate">
            {{ p.name }}
          </h3>
        </div>
      </div>
    </li>
  </ul>
</template>
