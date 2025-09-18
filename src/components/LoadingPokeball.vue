<template>
  <div class="flex flex-col items-center justify-center py-16">
    <div class="relative">
      <IconPokeball class="w-14 h-14 animate-spinSlow" />
      <div class="absolute inset-0 blur-md opacity-30">
        <IconPokeball class="w-14 h-14" />
      </div>
    </div>
    <p class="mt-3 text-sm text-slate-500">Loading Pokédex...</p>
  </div>
</template>

<script>
import IconPokeball from "./IconPokeball.vue";
export default { components: { IconPokeball } };
</script>
