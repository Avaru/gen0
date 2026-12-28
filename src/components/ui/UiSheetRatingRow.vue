<script setup lang="ts">
import type { SheetRating } from '@/data/characters/types'

defineProps<{ kind: 'approach' | 'skill'; rating: SheetRating; glitched?: boolean }>()
</script>
<template>
  <div class="sheet-rating-row" :class="kind" :data-state="glitched ? 'glitched' : (rating ?? 0)">
    <slot />
    <span class="rating-number" :data-rating="rating ?? 0" aria-hidden="true">
      <span>{{ rating ?? 0 }}</span>
    </span>
  </div>
</template>
<style scoped>
.sheet-rating-row {
  --row-padding: var(--space-4);
  --rating-fill: var(--color-surface);
  --row-name: var(--theme-name-color);
  --row-muted: var(--color-muted);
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
    --number-width: 3.5rem;
    padding-right: calc(var(--row-padding) + var(--number-width) + var(--space-2));
  }
  .approach {
    --number-width: 3rem;
    grid-template-columns: minmax(0, 1fr);
  }
  .rating-number {
    position: absolute;
    inset: var(--row-padding) var(--row-padding) var(--row-padding) auto;
    width: var(--number-width);
    container-type: size;
    display: grid;
    place-content: end;
    font-family: var(--font-display);
    font-weight: var(--theme-heading-weight);
    line-height: 1;
    pointer-events: none;
  }
  .rating-number > span {
    font-size: min(140cqh, var(--digit-limit, 360cqw));
    text-box: trim-both cap alphabetic;
    transform-origin: right;
    scale: 0.6 1;
    /* Trim the display font's side bearing to align the ink with the buttons. */
    transform: translateX(0.023em);
  }
  @container (aspect-ratio > 3 / 5) {
    .rating-number > span {
      scale: none;
    }
  }
  @container (aspect-ratio < 7 / 20) {
    .rating-number > span {
      --digit-limit: 520cqw;
      scale: 0.42 1;
    }
  }
  .rating-number[data-rating='2'] > span {
    transform: translateX(0.013em);
  }
  .rating-number[data-rating='0'] {
    color: var(--row-muted);
    opacity: 0.35;
  }
  .rating-number[data-rating='0'] > span {
    font-size: min(137cqh, var(--digit-limit, 360cqw));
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
