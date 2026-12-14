<template>
  <TransitionGroup name="flip-grid" tag="ul" class="grid">
    <li v-for="item in items" :key="item.id">{{ item.label }}</li>
  </TransitionGroup>
</template>

<script setup lang="ts">
export interface GridItem {
  id: string;
  label: string;
}

defineProps<{
  items: GridItem[];
}>();
</script>

<style>
.grid { position: relative; list-style: none; padding: 0; }
.flip-grid-move { transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1); }
.flip-grid-leave-active { position: absolute; width: 100%; opacity: 0; transition: opacity 150ms ease; }
@media (prefers-reduced-motion: reduce) {
  .flip-grid-move, .flip-grid-leave-active { transition: none; }
}
</style>
