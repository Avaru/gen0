<script setup lang="ts">
import type { SheetRating } from '@/data/characters/types'

defineProps<{ kind: 'approach' | 'skill'; rating: SheetRating; glitched?: boolean }>()
</script>
<template>
  <div class="sheet-rating-row" :class="kind" :data-state="glitched ? 'glitched' : (rating ?? 0)">
    <slot />
    <span class="rating-number" :data-rating="rating ?? 0" aria-hidden="true">
      {{ rating ?? 0 }}
    </span>
  </div>
</template>
<style scoped>
.sheet-rating-row {
  --row-padding: var(--space-4);
  --rating-fill: var(--color-surface);
  --row-name: var(--theme-name-color);
  --row-muted: var(--color-muted);
  --control-focus-color: var(--color-focus);
  color: var(--color-text);
  position: relative;
  display: grid;
  min-width: 0;
  gap: var(--space-3);
  padding: var(--row-padding);
  margin-top: var(--space-3);
  background: var(--rating-fill);
  border: 1px solid var(--color-border);
  transition: var(--control-color-transition);
}
[data-state='1'] {
  --rating-fill: var(--color-rating-one);
}
[data-state='2'] {
  --rating-fill: var(--color-signal);
}
[data-state='glitched'] {
  --rating-fill: var(--color-hot);
}
.sheet-rating-row:not([data-state='0']) {
  --row-name: var(--color-on-accent);
  --row-muted: var(--color-on-accent);
  --control-focus-color: var(--color-on-accent);
  color: var(--color-on-accent);
  border-color: var(--rating-fill);
}
.sheet-rating-row::after {
  content: '';
  position: absolute;
  top: -1px;
  right: 0;
  width: 1.75rem;
  height: 3px;
  background: var(--theme-row-mark);
  opacity: 0.55;
  pointer-events: none;
}
.skill {
  --row-padding: var(--space-2);
  grid-template-columns: minmax(6rem, max-content) minmax(0, 1fr);
  align-items: end;
  gap: var(--space-2);
  margin-top: var(--space-2);
}
.skill::before {
  content: '';
  position: absolute;
  bottom: -1px;
  left: -1px;
  width: 0.5rem;
  height: 0.5rem;
  border-left: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  opacity: 0.45;
  pointer-events: none;
}
.skill::after {
  width: 2.5rem;
  height: 4px;
  opacity: 0.8;
}
.skill:nth-of-type(3n)::after {
  width: 1.5rem;
}
.skill:not([data-state='0'])::after {
  background: repeating-linear-gradient(
    90deg,
    currentColor 0 1px,
    transparent 1px 4px,
    currentColor 4px 6px,
    transparent 6px 9px
  );
}
.rating-number {
  display: none;
}
@media screen {
  .sheet-rating-row {
    --number-width: 3rem;
    padding-right: calc(var(--row-padding) + var(--number-width) + var(--space-2));
  }
  .approach {
    grid-template-columns: minmax(0, 1fr);
  }
  .rating-number {
    position: absolute;
    right: var(--row-padding);
    bottom: var(--row-padding);
    width: var(--number-width);
    display: block;
    text-align: center;
    font-family: var(--font-display);
    font-weight: var(--theme-heading-weight);
    font-size: 6.75rem;
    line-height: 1;
    text-box: trim-both cap alphabetic;
    pointer-events: none;
  }
  .rating-number[data-rating='0'] {
    color: var(--row-muted);
    opacity: 0.35;
    /* The rounded zero extends above and below the other digits. */
    font-size: 6.5rem;
    margin-bottom: 0.012em;
  }
}
@media screen and (max-width: 30rem) {
  .skill {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media screen and (max-width: 26rem) {
  .sheet-rating-row {
    --row-padding: var(--space-2);
    --number-width: 2.75rem;
  }
}
</style>
