<script setup lang="ts">
import UiToggle from './UiToggle.vue'

defineProps<{ title: string; complete: boolean; outputLabel: string }>()
const noLimits = defineModel<boolean>({ required: true })
</script>

<template>
  <div v-if="noLimits || !complete" class="rating-limit">
    <UiToggle
      v-model="noLimits"
      class="limit-toggle"
      compact
      label="no limits"
      :input-label="`No limits for ${title}`"
    />
    <output v-if="!noLimits" :aria-label="outputLabel"><slot /></output>
  </div>
</template>

<style scoped>
.rating-limit {
  display: grid;
  grid-template-rows: 1rem 1fr;
  justify-items: start;
  white-space: nowrap;
  font-family: var(--font-display);
  font-size: var(--font-sheet-heading-size);
  /* Match the capital letters. On small headings, use the surrounding space evenly. */
  height: max(1cap, 2rem);
  margin-block: min(0px, (1cap - 2rem) / 2);
}
.limit-toggle {
  align-self: center;
  --font-choice: var(--font-display);
  --font-choice-size: 0.875rem;
  --toggle-fill: var(--color-on-accent);
  --toggle-border: color-mix(in srgb, currentColor 50%, var(--color-on-accent));
  --toggle-thumb: var(--color-hot);
  --toggle-checked-fill: var(--color-signal);
  --toggle-checked-hover-fill: var(--color-signal);
}
output {
  align-self: end;
  color: var(--card-title);
  font-size: clamp(1.0625rem, 0.39em, 1.375rem);
  font-weight: var(--theme-name-weight);
  line-height: 1;
  text-box: trim-both cap alphabetic;
}
@media print {
  .rating-limit {
    display: none;
  }
}
</style>
