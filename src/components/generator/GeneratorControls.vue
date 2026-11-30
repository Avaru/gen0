<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GENUS } from '@/builders/types'
import { availableCategories } from '@/generator/categories'
import { getSetting } from '@/generator/settingRegistry'
import { CORPORATION_SIZE } from '@/patterns/cyberpunk/corporations/helpers'
import type { GeneratorSettings } from '@/generator/settings'
import UiButton from '@/components/ui/UiButton.vue'
import UiGeneratorPanel from '@/components/ui/UiGeneratorPanel.vue'
import UiCategoryPicker from '@/components/ui/UiCategoryPicker.vue'
import UiSegments from '@/components/ui/UiSegments.vue'
import UiChecks from '@/components/ui/UiChecks.vue'

const props = defineProps<{ settings: GeneratorSettings; busy: boolean }>()
const emit = defineEmits<{
  update: [patch: Partial<GeneratorSettings>]
  generate: []
}>()
const generationClicks = ref(0)
watch(
  () => props.settings.setting,
  () => {
    generationClicks.value = 0
  },
)
function generate() {
  if (props.busy) return
  generationClicks.value++
  emit('generate')
}
function chooseCategory(id: string) {
  if (props.busy) return
  if (props.settings.category === id) emit('generate')
  else emit('update', { category: id })
}
const showCategoryButtons = computed(() => props.settings.setting === 'nothingness')
const available = computed(() =>
  availableCategories({ setting: props.settings.setting, flavor: props.settings.flavor }),
)
const category = computed(() => available.value.find((item) => item.id === props.settings.category))
const hideChoiceLabel = computed(
  () => Number(!!category.value?.gender) + Number(!!category.value?.corporationSize) === 1,
)
const flavorOptions = computed(() =>
  getSetting(props.settings.setting).flavors.map((item) => ({ value: item.id, label: item.label })),
)
const genderOptions = [
  { value: GENUS.M, label: 'Masculine' },
  { value: GENUS.F, label: 'Feminine' },
] as const
const sizeOptions = [
  { value: CORPORATION_SIZE.A, label: 'Minor' },
  { value: CORPORATION_SIZE.AA, label: 'Large (AA)' },
  { value: CORPORATION_SIZE.AAA, label: 'Mega (AAA)' },
]
</script>

<template>
  <UiGeneratorPanel as="form" aria-label="Generator settings" @submit.prevent="generate">
    <UiSegments
      v-if="settings.flavor && flavorOptions.length > 1"
      :model-value="settings.flavor"
      label="Flavor"
      name="flavor"
      :options="flavorOptions"
      @update:model-value="emit('update', { flavor: $event })"
    />
    <UiCategoryPicker
      v-if="!showCategoryButtons && available.length > 1"
      :model-value="settings.category"
      :options="available"
      @update:model-value="emit('update', { category: $event })"
    />
    <p v-if="category?.coverage">{{ category.coverage }}</p>
    <UiChecks
      v-if="category?.gender"
      :model-value="settings.gender"
      label="Given names"
      :hide-label="hideChoiceLabel"
      name="gender"
      :options="genderOptions"
      @update:model-value="emit('update', { gender: $event })"
    />
    <UiChecks
      v-if="category?.corporationSize"
      :model-value="settings.size"
      label="Corporation size"
      :hide-label="hideChoiceLabel"
      name="size"
      :options="sizeOptions"
      @update:model-value="emit('update', { size: $event })"
    />
    <div
      v-if="showCategoryButtons"
      class="nothingness-categories"
      role="group"
      aria-label="Category"
    >
      <UiButton
        v-for="item in available"
        :key="item.id"
        :aria-pressed="settings.category === item.id"
        :aria-disabled="busy"
        @click="chooseCategory(item.id)"
      >
        {{ item.label }}
      </UiButton>
    </div>
    <UiButton
      v-else
      type="submit"
      :disabled="busy"
      :aria-busy="busy"
      :activation="generationClicks"
    >
      Generate names
    </UiButton>
  </UiGeneratorPanel>
</template>
