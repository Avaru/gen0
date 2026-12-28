<script setup lang="ts">
import UiScrambleText from './UiScrambleText.vue'

withDefaults(
  defineProps<{
    title: string
    headingId: string
    headingClass?: string
    edge?: 'signal' | 'hot'
    state?: 'empty' | 'cyan' | 'yellow' | 'red'
  }>(),
  { edge: 'signal', state: 'empty' },
)
</script>

<template>
  <section class="sheet-card" :data-state="state" :data-edge="edge" :aria-labelledby="headingId">
    <header class="card-heading" :class="headingClass">
      <h2 :id="headingId"><UiScrambleText :text="title" /><slot name="title-extra" /></h2>
      <slot name="actions" />
      <slot name="heading-extra" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.sheet-card {
  --card-fill: var(--theme-panel-fill);
  --card-ink: var(--color-text);
  --card-muted: var(--color-muted);
  --card-title: var(--theme-title-color);
  --card-title-shadow: var(--theme-heading-shadow);
  position: relative;
  min-width: 0;
  padding: var(--sheet-card-padding);
  color: var(--card-ink);
  background: var(--card-fill);
  background-image: var(--theme-panel-texture);
  border: var(--theme-panel-border-width) solid var(--color-border);
  border-top: var(--theme-panel-rule-width) solid var(--color-signal);
  border-radius: var(--radius-lg);
  box-shadow: var(--theme-panel-shadow);
  transition: var(--control-color-transition);
}
[data-edge='hot'] {
  border-top-color: var(--color-hot);
}
[data-state='cyan'] {
  --card-fill: var(--color-signal);
}
[data-state='yellow'] {
  --card-fill: var(--color-rating-one);
}
[data-state='red'] {
  --card-fill: var(--color-hot);
}
.sheet-card:not([data-state='empty']) {
  --card-ink: var(--color-on-accent);
  --card-muted: var(--card-ink);
  --sheet-symbol-ink: #000;
  --sheet-symbol-square: #000;
  --card-title: var(--card-ink);
  --card-title-shadow: none;
  --control-focus-color: var(--color-on-accent);
}
.sheet-card::before {
  content: var(--theme-sheet-rule-content, none);
  position: absolute;
  top: calc(-1 * var(--theme-panel-rule-width));
  left: calc(-1 * var(--theme-panel-border-width));
  right: calc(-1 * var(--theme-panel-border-width));
  height: var(--theme-panel-rule-width);
  background: var(--theme-sheet-rule-wear);
  opacity: 0.5;
  pointer-events: none;
}
.sheet-card::after {
  content: '';
  position: absolute;
  top: var(--sheet-card-edge-offset);
  right: var(--space-3);
  width: var(--sheet-card-edge-width);
  height: var(--sheet-card-edge-height);
  background: var(--theme-panel-edge);
  pointer-events: none;
}
.sheet-card:where([data-theme='never-midnight'] *) {
  border: 1px solid #8b80604d;
  padding-left: 2.5rem;
  rotate: -0.25deg;
}
.sheet-card:where([data-theme='never-midnight'] *)::before {
  top: 1rem;
  bottom: 1rem;
  left: 1.75rem;
  right: auto;
  width: 1px;
  height: auto;
  background: var(--theme-paper-guide);
}
.sheet-card:where([data-theme='never-midnight'] *):nth-child(even) {
  rotate: 0.25deg;
}
.sheet-card:where([data-theme='never-midnight'] *)::after {
  top: auto;
  bottom: -0.5rem;
  right: -0.5rem;
  width: 3.5rem;
  height: 3.5rem;
  background: var(--color-ritual);
  mask-image: var(--theme-arcane-seal);
  mask-size: contain;
  rotate: -19deg;
  opacity: 0.6;
}
.card-heading:where([data-theme='never-midnight'] *) {
  border-bottom: 2px dashed var(--color-text);
  padding-bottom: var(--space-3);
}
h2:where([data-theme='never-midnight'] *) {
  padding-right: var(--space-2);
  text-decoration: underline;
  text-decoration-color: var(--color-neon);
  text-decoration-thickness: 0.12em;
  text-underline-offset: -0.08em;
  text-decoration-skip-ink: none;
}
/* Rules passed into a card share typography without styling child component internals. */
:slotted(.rule),
:slotted(.rules) {
  margin-bottom: var(--space-4);
  font-size: var(--font-sheet-rule-size);
  line-height: 1.35;
}
.card-heading {
  --button-font-size: var(--sheet-action-font-size, 1.375rem);
  --button-padding-inline: var(--sheet-action-padding-inline, var(--space-6));
  --button-padding-block: var(--sheet-action-padding-block, var(--space-2));
  --button-min-height: var(--sheet-action-min-height, auto);
  --button-margin-top: var(--sheet-action-margin-top, 0);
  --button-line-height: var(--sheet-action-line-height, normal);
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-4);
  margin-bottom: var(--card-heading-gap, var(--space-4));
  min-width: 0;
}
/* Direct action buttons align like action groups without parent overrides. */
:slotted(button) {
  margin-inline-start: auto;
}
h2 {
  mask-image: var(--theme-sheet-heading-mask, none);
  --scramble-color: var(--card-title);
  min-width: 0;
  font-family: var(--font-display);
  font-size: var(--font-sheet-heading-size);
  font-weight: var(--theme-heading-weight);
  text-transform: uppercase;
  letter-spacing: -0.02em;
  color: var(--card-title);
  text-shadow: var(--card-title-shadow);
  overflow-wrap: anywhere;
}
@media screen {
  h2 {
    line-height: 1;
    text-box-trim: trim-start;
    text-box-edge: cap alphabetic;
  }
}
@media (forced-colors: active) {
  h2 {
    mask-image: none;
  }
  .sheet-card::before,
  .sheet-card::after {
    display: none;
  }
}
</style>
