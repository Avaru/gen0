<script setup lang="ts">
import UiSheetSymbol from './UiSheetSymbol.vue'
import UiSheetField from './UiSheetField.vue'
import UiSheetCard from './UiSheetCard.vue'
import type { CharacterSheet } from '@/data/characters/types'
import UiToggle from './UiToggle.vue'
import UiButton from './UiButton.vue'
import { ref, useTemplateRef } from 'vue'
import { generateNames } from '@/generator/categories'
import type { Flavor } from '@/generator/options'

const props = withDefaults(defineProps<{ flavor?: Flavor }>(), { flavor: 'cyberpunk' })
const augmentations = defineModel<CharacterSheet['augmentations']>({ required: true })
const rerollButtons = useTemplateRef('reroll-buttons')
const error = ref('')
function remove(index: number) {
  augmentations.value[index]!.description = ''
  rerollButtons.value?.[index]?.focus()
}

function regenerate(index: number) {
  error.value = ''
  try {
    const result = generateNames('augmentations', 1, { flavor: props.flavor })[0]
    if (!result) return
    augmentations.value[index]!.description = [result.primary, result.details]
      .filter(Boolean)
      .join(' · ')
      .replace(/\n/g, ' · ')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Could not generate an augmentation.'
  }
}
</script>

<template>
  <UiSheetCard
    class="augmentations-card"
    title="Augmentations"
    heading-id="augmentations-heading"
    edge="hot"
  >
    <div class="rules">
      <p>
        Mark <UiSheetSymbol kind="stress" label="stress" /> to activate an enhanced capability
        <em>(e.g. therma-vision, wired reflexes, augmented strength)</em> or produce/conceal an
        specific compact asset <em>(chemicals, blade, nanobots)</em>. Can be combined with a
        <strong>Push</strong>.
      </p>
      <p>
        Mark <strong>Special Resistance</strong> to wield it against a fitting type of Consequence
        <em
          >(e.g. neural firewall, behavioral analyzer, toxin neutralizer, fireproof coating,
          etc)</em
        >.
      </p>
      <p>
        <em
          >you may declare additional Augmentations or extra functionalities of existing ones as
          <strong>UPGRADES</strong></em
        >
      </p>
    </div>
    <div
      v-for="(augmentation, index) in augmentations"
      :key="index"
      class="augmentation-row"
      :class="{ glitched: augmentation.glitched }"
    >
      <div class="augmentation-field">
        <UiSheetField
          v-model="augmentation.description"
          multiline
          :rows="1"
          :filled="!!augmentation.description.trim()"
          :aria-label="`Augmentation ${index + 1}`"
        />
        <UiButton
          v-if="augmentation.description.trim()"
          appearance="icon"
          icon="close"
          variant="secondary"
          :aria-label="`Remove augmentation ${index + 1}`"
          :title="`Remove augmentation ${index + 1}`"
          @click="remove(index)"
        />
        <UiButton
          ref="reroll-buttons"
          appearance="icon"
          icon="reroll"
          variant="secondary"
          :aria-label="`Regenerate augmentation ${index + 1}`"
          :title="`Regenerate augmentation ${index + 1}`"
          @click="regenerate(index)"
        />
      </div>
      <UiToggle
        v-model="augmentation.glitched"
        label="Glitched"
        hazard
        :input-label="`Augmentation ${index + 1} glitched`"
      />
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </UiSheetCard>
</template>

<style scoped>
.rules p + p {
  margin-top: var(--space-2);
}
strong {
  text-transform: uppercase;
}
.augmentation-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--space-2);
  padding-block: var(--space-4);
  transition: var(--control-color-transition);
}

.augmentation-field {
  --button-icon-size: 1.75rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  align-items: start;
  gap: var(--space-1);
  min-width: 0;
}
@media print {
  .augmentation-field {
    display: block;
  }
}
.glitched {
  color: var(--color-hot);
}

.augmentation-row :deep(textarea.sheet-field) {
  display: block;
  field-sizing: content;
  line-height: 1.1;
  padding-block: max(var(--space-2), calc((var(--control-height) - 1.1em - 2px) / 2));
}

@media (max-width: 40rem) {
  .augmentation-row {
    grid-template-columns: minmax(0, 1fr);
  }
  .augmentation-row > :last-child {
    grid-column: 1;
    justify-self: end;
  }
}
</style>
