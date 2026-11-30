<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { settingFromRoute } from '@/generator/settings'
import { usePreferencesStore } from '@/stores/preferences'
import UiToggle from '@/components/ui/UiToggle.vue'
import UiScrambleText from '@/components/ui/UiScrambleText.vue'

const route = useRoute()
const showCorpModeSwitch = computed(() => {
  const { id } = settingFromRoute(route)
  return id === 'cyberpunk' || id === 'never-midnight'
})
const preferences = usePreferencesStore()
const corpModeSwitch = ref(preferences.soullessCorpMode)
let corpModeToggles: number[] = []

function toggleCorpMode(enabled: boolean) {
  corpModeSwitch.value = enabled
  const now = performance.now()
  corpModeToggles = corpModeToggles.filter((time) => now - time <= 5000)
  corpModeToggles.push(now)

  if (preferences.soullessCorpMode) {
    preferences.soullessCorpMode = false
    corpModeToggles = []
  } else if (enabled && corpModeToggles.length >= 3) {
    preferences.soullessCorpMode = true
    corpModeToggles = []
  }
}
</script>
<template>
  <div class="about-page">
    <UiToggle
      v-if="showCorpModeSwitch"
      :model-value="corpModeSwitch"
      @update:model-value="toggleCorpMode"
      class="corp-mode"
      label="soulless corp mode"
    />
    <article>
      <h1><UiScrambleText text="About gen 0" /></h1>
      <p>
        <UiScrambleText
          text="Created by Anton Katzer, gen 0 is the successor of the name generators from RPGenerator and itemcards.com. All fragments used to build the lists are hand-crafted, sourced from census data, or inspired by cyberpunk/scifi/rpg universes, providing names and ideas for tabletop roleplaying sessions."
        />
      </p>
      <p>
        <UiScrambleText
          text="The name lists have grown over the years from census data, freely available name lists and ideas developed at the gaming table. The generator is always in development. Imagine a 90s “under construction” GIF here and pretend it fits the retro cyberpunk aesthetic."
        />
      </p>

      <p>
        <UiScrambleText
          text="Mothership character portraits come from the awesome"
          has-space-after
        />
        <a
          href="https://ashen-victor.itch.io/sci-fi-character-portraits-poject"
          target="_blank"
          rel="noopener noreferrer"
          title="View Ashen Victor’s character portraits (opens in a new tab)"
          ><UiScrambleText
            class="link-label"
            text="Sci Fi Character portraits project by Ashen Victor" /></a
        >.
      </p>
      <p>
        <UiScrambleText text="“Sparkle On” data and icons done by the amazing" has-space-after />
        <a
          href="https://thirstyforred.itch.io/sparkle-on-primer"
          target="_blank"
          rel="noopener noreferrer"
          title="View the Sparkle On primer (opens in a new tab)"
          ><UiScrambleText class="link-label" text="ThirstyForRed" /></a
        >.
      </p>
      <p>
        <UiScrambleText text="Everything here is available on" has-space-after />
        <a
          href="https://github.com/Avaru/gen0"
          target="_blank"
          rel="noopener noreferrer"
          title="View gen0 on GitHub (opens in a new tab)"
          ><UiScrambleText class="link-label" text="GitHub" /></a
        >.
      </p>
      <p>
        <UiScrambleText
          text="Do with everything here what CC BY-NC 4.0 allows, with one added restriction: I do not allow any of the data in this project to be used for training or developing AI models without my explicit permission."
        />
      </p>
      <p>
        <UiScrambleText text="Fuck you, billionaires, really." />
      </p>
    </article>
  </div>
</template>
<style scoped>
.about-page {
  position: relative;
}
article {
  display: grid;
  gap: var(--space-6);
  max-width: 42rem;
  color: var(--color-on-page);
  overflow-wrap: anywhere;
}
.corp-mode {
  position: absolute;
  top: calc(var(--space-2) - var(--space-6));
  right: 0;
  min-height: 1rem;
  flex-direction: row;
  gap: var(--space-2);
  font-size: 0.625rem;
  font-weight: 400;
  color: var(--color-on-page);
  opacity: 0.3;
}
.corp-mode:hover,
.corp-mode:focus-within {
  opacity: 1;
}
.corp-mode :deep(.track) {
  width: 1.625rem;
  height: 1rem;
  border-color: currentColor;
  background: var(--color-page);
}
.corp-mode :deep(.track::after) {
  width: 0.5rem;
  height: 0.5rem;
  background: currentColor;
}
.corp-mode :deep(input:checked + .track) {
  background: var(--color-on-page);
  border-color: var(--color-on-page);
}
.corp-mode :deep(input:checked + .track::after) {
  background: var(--color-page);
}
.corp-mode:hover {
  color: var(--color-on-page);
}
.corp-mode:hover :deep(input + .track) {
  border-color: var(--color-on-page);
}
.corp-mode:hover :deep(input:not(:checked) + .track) {
  background: var(--color-page);
}
.corp-mode:hover :deep(input:checked + .track) {
  background: var(--color-on-page);
}
@media (prefers-reduced-motion: no-preference) {
  .corp-mode {
    transition: opacity 200ms ease;
  }
}
@media (forced-colors: active) {
  .corp-mode {
    opacity: 1;
  }
}
</style>
