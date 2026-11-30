<script setup lang="ts">
import type { Theme } from '@/styles/themes'
import { themeKey } from '@/styles/themes'
import { useRoute, useRouter, type NavigationFailure } from 'vue-router'
import { computed, nextTick, provide, ref, useTemplateRef, watch } from 'vue'
import {
  normalizeGeneratorSettings,
  settingsFromRoute,
  settingsPath,
  settingsQuery,
} from '@/generator/settings'
import UiScrambleText from '@/components/ui/UiScrambleText.vue'
import UiBrandTitle from '@/components/ui/UiBrandTitle.vue'
import UiButton from './UiButton.vue'
import UiSettingPicker from './UiSettingPicker.vue'
import { getSetting, settings } from '@/generator/settingRegistry'
const props = defineProps<{ theme: Theme }>()
provide(
  themeKey,
  computed(() => props.theme),
)
const showCharacterGuide = ref(false)
provide('showCharacterGuide', showCharacterGuide)
const version = __APP_VERSION__
const route = useRoute()
const router = useRouter()
const selectedSettings = computed(() => settingsFromRoute(route))
const setting = computed(() => getSetting(selectedSettings.value.setting))
function selectSetting(id: string) {
  if (id === selectedSettings.value.setting) return
  const next = normalizeGeneratorSettings({ setting: id })
  void router.push({ path: settingsPath(next), query: settingsQuery(next) })
}
const main = useTemplateRef<HTMLElement>('main')
const sheetHeading = useTemplateRef<HTMLHeadingElement>('sheet-heading')
const isAbout = computed(() => route.matched.some((record) => record.path.endsWith('/about')))
const isCharacter = computed(() =>
  route.matched.some((record) => record.meta.characterSheet || record.path === '/chars/cbrpnk'),
)
const page = computed(() => (isAbout.value ? 'about' : isCharacter.value ? 'char' : 'generator'))
// Announce the new page without taking focus from controls on settings changes.
watch(
  () => route.matched,
  async (matched, previous) => {
    const pageKind = (records: typeof matched) =>
      records.some((record) => record.path.endsWith('/about'))
        ? 'about'
        : records.some((record) => record.meta.characterSheet || record.path === '/chars/cbrpnk')
          ? 'char'
          : 'generator'
    const next = pageKind(matched)
    const changedSheet =
      next === 'char' && matched[matched.length - 1] !== previous[previous.length - 1]
    if (!previous.length || (next === pageKind(previous) && !changedSheet)) return
    await nextTick()
    const heading = sheetHeading.value
    if (next === 'char' && heading) {
      const { top, bottom } = heading.getBoundingClientRect()
      if (top < 0 || bottom > window.innerHeight) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
      heading.focus({ preventScroll: true })
    } else {
      main.value?.focus({ preventScroll: true })
    }
  },
)
async function navigateFromMenu(
  event: MouseEvent,
  navigate: (event?: MouseEvent) => Promise<void | NavigationFailure>,
) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  await navigate(event)
  await nextTick()
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}
const generatorNavigation = computed(() => {
  const settings = settingsFromRoute(route)
  return {
    path: settingsPath(settings),
    query: settingsQuery(settings),
  }
})
const aboutNavigation = computed(() => ({
  path: `${settingsPath(settingsFromRoute(route))}/about`,
  query: settingsQuery(settingsFromRoute(route)),
}))
</script>
<template>
  <a class="skip" href="#main">{{
    page === 'generator' ? 'Skip to generator' : 'Skip to content'
  }}</a>
  <div class="shell" :data-theme="theme">
    <header :class="{ 'sparkle-header': theme === 'sparkle-on' }">
      <nav aria-label="Main navigation">
        <RouterLink
          v-if="page !== 'generator'"
          v-slot="{ href, navigate }"
          :to="generatorNavigation"
          custom
        >
          <a :href="href" @click="navigateFromMenu($event, navigate)"
            ><span class="link-label">{{
              theme === 'nothingness' ? 'Generator' : 'Name generator'
            }}</span></a
          >
        </RouterLink>
        <RouterLink
          v-if="setting.characterSheet && !isCharacter"
          v-slot="{ href, navigate }"
          :to="setting.characterSheet.path"
          custom
        >
          <a :href="href" @click="navigateFromMenu($event, navigate)"
            ><span class="link-label">{{ setting.characterSheet.label }}</span></a
          >
        </RouterLink>
        <UiSettingPicker
          v-if="settings.length > 1"
          :model-value="selectedSettings.setting"
          @update:model-value="selectSetting"
        />
        <RouterLink v-if="!isAbout" v-slot="{ href, navigate }" :to="aboutNavigation" custom>
          <a :href="href" @click="navigateFromMenu($event, navigate)"
            ><span class="link-label">About</span></a
          >
        </RouterLink>
      </nav>
      <div v-if="theme === 'sparkle-on'" class="sparkle-masthead">
        <UiBrandTitle />
        <span class="caption">
          {{ setting.label }}
          <span class="caption-line">{{ setting.caption }}</span>
        </span>
      </div>
      <div v-else-if="theme === 'nothingness'" class="nothingness-masthead">
        <UiBrandTitle />
        <component :is="isAbout ? 'span' : 'h1'" class="caption">{{ setting.caption }}</component>
      </div>
      <template v-else>
        <UiBrandTitle />
        <h1 v-if="isCharacter" ref="sheet-heading" class="caption" tabindex="-1">
          {{ setting.label === 'Cyberpunk' ? 'CBR+PNK' : setting.label }}
          <span class="caption-line">{{
            setting.id === 'cyberpunk'
              ? 'Runner sheet'
              : setting.id === 'mothership'
                ? 'Character sheet'
                : 'Student sheet'
          }}</span>
        </h1>
        <span v-else class="caption">{{ setting.caption }}</span>
      </template>
      <div v-if="isCharacter && setting.id === 'cyberpunk'" class="character-actions">
        <UiButton
          :aria-expanded="showCharacterGuide"
          aria-controls="runner-guide"
          @click="showCharacterGuide = !showCharacterGuide"
          >guide</UiButton
        >
      </div>
      <div
        v-if="isCharacter && setting.id === 'mothership'"
        class="character-actions mothership-actions"
      >
        <slot name="character-actions" />
      </div>
      <a
        class="version"
        href="https://github.com/Avaru/gen0"
        target="_blank"
        rel="noopener noreferrer"
        title="View gen0 on GitHub (opens in a new tab)"
        ><UiScrambleText class="link-label" :text="`#${version}`"
      /></a>
    </header>
    <main id="main" ref="main" tabindex="-1"><slot /></main>
  </div>
</template>
<style scoped>
.shell {
  max-width: 74rem;
  margin-inline: auto;
  padding: var(--space-6) var(--space-4) var(--space-8);
}
.shell :deep(a) {
  color: inherit;
  text-decoration: none;
}
.shell :deep(.link-label) {
  display: inline-block;
  padding: 0 1px;
  border-bottom: 1px solid currentColor;
  background-image: linear-gradient(var(--color-link-background), var(--color-link-background));
  background-repeat: no-repeat;
  background-size: 0% 100%;
  transition: var(--link-transition);
}
.shell :deep(a:hover .link-label),
.shell :deep(a:focus-visible .link-label) {
  color: var(--color-link-hover, var(--color-accent));
  background-size: 100% 100%;
  border-bottom-color: var(--color-signal);
}
.shell :deep(a.version .link-label) {
  border-bottom: 0;
}
.shell :deep(a:focus-visible) {
  outline-color: var(--color-on-page);
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-3);
  color: var(--color-on-page);
  padding-bottom: var(--space-6);
  margin-bottom: var(--space-6);
  border-bottom: var(--theme-header-rule-width) solid var(--color-on-page);
  position: relative;
}
nav {
  flex-basis: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  justify-content: flex-end;
  padding-right: calc(3rem + var(--space-3));
}
nav a {
  display: inline-flex;
  align-items: center;
  min-height: var(--control-height);
  padding-inline: 1px;
  font-family: var(--font-choice, inherit);
  font-size: var(--font-choice-size, inherit);
  font-weight: var(--font-choice-weight, 600);
  line-height: var(--line-height-choice, normal);
}
main:focus {
  outline: none;
}
header::after {
  content: '';
  position: absolute;
  bottom: calc(-1 * var(--theme-header-rule-width));
  right: 0;
  width: 30%;
  height: var(--theme-header-rule-width);
  background: var(--theme-rule);
  background-color: var(--color-page);
}
header::before {
  content: '';
  position: absolute;
  top: calc((var(--control-height) - 0.625rem) / 2);
  right: 0;
  width: 3rem;
  height: 0.625rem;
  background: var(--theme-panel-edge);
  pointer-events: none;
}
.character-actions {
  --button-flex: 0 0 auto;
  --button-font-size: var(--font-control-size);
  --button-padding-inline: var(--space-2);
  --button-white-space: nowrap;
  position: absolute;
  bottom: calc(var(--space-2) + 0.625rem + var(--space-2));
  right: 0;
  display: flex;
  gap: var(--space-2);
}
.mothership-actions {
  right: var(--space-2);
  bottom: calc(var(--space-6) + 0.625rem + var(--space-2));
}
@media (max-width: 63.999rem) {
  .mothership-actions {
    position: static;
    flex-basis: 100%;
    justify-content: flex-end;
    margin-bottom: calc(var(--space-6) + 0.625rem);
  }
}
@media (max-width: 47.999rem) {
  h1.caption:where([tabindex]) {
    flex-basis: 100%;
    max-width: calc(100% - 11rem);
    margin-right: 11rem;
  }
}
.version {
  position: absolute;
  bottom: var(--space-2);
  right: 0;
  font-size: 0.625rem;
  line-height: 1;
  white-space: nowrap;
}
.caption {
  font-family: var(--font-body);
  line-height: 1.5;
  max-width: 15rem;
  font-size: clamp(0.875rem, 2vw, 1rem);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.caption-line {
  display: block;
}
.skip {
  position: fixed;
  top: var(--space-2);
  left: var(--space-2);
  z-index: 10;
  transform: translateY(-200%);
  padding: var(--space-3);
  background: var(--color-surface);
  color: var(--color-accent);
}
.skip:focus {
  transform: none;
}
@media (min-width: 48rem) {
  .shell {
    padding: var(--space-8);
  }
}
.shell[data-theme='mothership'] header {
  align-items: center;
  gap: var(--space-2);
  padding-bottom: var(--space-2);
  background: var(--color-page);
  color: var(--color-text);
}
.shell[data-theme='mothership'] nav {
  padding-right: 0;
  background: var(--color-page);
  color: var(--color-text);
}
.shell[data-theme='mothership'] header::before,
.shell[data-theme='mothership'] header::after {
  display: none;
}
.shell[data-theme='mothership'] .version {
  right: var(--space-2);
  bottom: var(--space-1);
}
.shell[data-theme='mothership'] .version:focus-visible {
  outline-color: currentColor;
}
.shell[data-theme='mothership'] .caption {
  border-left: 1px solid currentColor;
  padding-left: var(--space-3);
  white-space: pre-line;
  font-size: clamp(0.6875rem, 2vw, 0.875rem);
}
.shell[data-theme='mothership'] .caption::first-line {
  font-family: var(--font-display);
  font-size: clamp(1rem, 2vw, 1.25rem);
  font-weight: var(--theme-heading-weight);
  letter-spacing: 0.03em;
}
@media (max-width: 24rem) {
  .shell[data-theme='mothership'] .caption {
    flex-basis: 100%;
    border-left: 0;
  }
}
@media (min-width: 38rem) and (forced-colors: none) {
  .shell[data-theme='mothership'] header::after {
    display: block;
    right: var(--space-4);
    bottom: var(--space-6);
    width: clamp(4rem, 15vw, 9rem);
    height: 0.625rem;
    background: var(--mothership-stripes);
    pointer-events: none;
  }
}
@media (forced-colors: active) {
  .shell[data-theme='mothership'] header {
    border-bottom: 2px solid CanvasText;
  }
}
.shell[data-theme='never-midnight'] {
  position: relative;
  isolation: isolate;
  overflow-x: clip;
}
.shell[data-theme='never-midnight']::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: 1.25rem;
  right: 1.5rem;
  width: clamp(8rem, 26vw, 19rem);
  aspect-ratio: 1;
  border: 1px solid var(--color-neon);
  border-radius: 50%;
  background: repeating-conic-gradient(
    from 13deg,
    color-mix(in srgb, var(--color-ritual) 70%, transparent) 0deg 1deg,
    transparent 1deg 30deg
  );
  mask-image: radial-gradient(
    circle,
    transparent 0 48%,
    #000 49% 51%,
    transparent 52% 61%,
    #000 62%
  );
  transform: rotate(-17deg);
  animation: ritual-orbit 120s linear infinite;
  opacity: 0.65;
  pointer-events: none;
}
.shell[data-theme='never-midnight'] .caption {
  align-self: flex-end;
  white-space: pre-line;
  max-width: 21rem;
  font-family: var(--font-body);
  font-weight: 400;
  line-height: 1.1;
  font-size: clamp(0.625rem, 1.4vw, 0.875rem);
  letter-spacing: 0;
  text-transform: none;
  color: var(--color-on-page);
  transform: none;
}
.shell[data-theme='never-midnight'] header {
  padding-bottom: var(--space-6);
  border-bottom-width: 6px;
  border-image: repeating-linear-gradient(
      90deg,
      var(--color-on-page) 0 23px,
      transparent 23px 26px,
      var(--color-on-page) 26px 29px,
      transparent 29px 33px
    )
    1;
}
.shell[data-theme='never-midnight'] header::after {
  display: none;
}
@keyframes ritual-orbit {
  to {
    transform: rotate(343deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .shell[data-theme='never-midnight']::before {
    animation: none;
  }
}
@media (forced-colors: active) {
  .shell[data-theme='never-midnight']::before {
    display: none;
  }
  .shell[data-theme='never-midnight'] .caption {
    white-space: pre-line;
    border: 1px solid CanvasText;
  }
}
</style>
