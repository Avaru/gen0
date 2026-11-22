<script setup lang="ts">
import type { FashionAttribute } from '@/data/fashion'
import { capitalize } from '@/helper/capitalize'
import cool from '@/assets/sparkle-on/cool.png'
import cute from '@/assets/sparkle-on/cute.png'
import elegant from '@/assets/sparkle-on/elegant.png'
import lively from '@/assets/sparkle-on/lively.png'
import sexy from '@/assets/sparkle-on/sexy.png'
import warm from '@/assets/sparkle-on/warm.png'

defineProps<{ attributes: readonly FashionAttribute[] }>()

const icons = { cool, cute, elegant, lively, sexy, warm } satisfies Record<FashionAttribute, string>
</script>

<template>
  <ul class="fashion-attributes" role="list" aria-label="Fashion attributes">
    <li v-for="attribute in attributes" :key="attribute" :data-attribute="attribute">
      <img :src="icons[attribute]" alt="" width="36" height="36" />
      <span>{{ capitalize(attribute) }}</span>
    </li>
  </ul>
</template>

<style scoped>
.fashion-attributes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  font-family: var(--sparkle-font-serif, serif);
  font-style: italic;
  font-weight: 600;
}
img {
  flex: none;
  margin-inline: -0.25rem var(--fashion-icon-label-offset, -0.25rem);
}
li:first-child img {
  margin-inline-start: var(--fashion-icon-leading-offset, -4px);
}
[data-attribute='cool'] {
  --fashion-icon-leading-offset: -9px;
  color: #075a88;
}
[data-attribute='cute'] {
  --fashion-icon-leading-offset: -6px;
  color: #9d263e;
}
[data-attribute='elegant'] {
  --fashion-icon-label-offset: -7px;
  --fashion-icon-leading-offset: -10px;
  color: #285e20;
}
[data-attribute='lively'] {
  --fashion-icon-label-offset: -1px;
  color: #754309;
}
[data-attribute='sexy'] {
  --fashion-icon-label-offset: -9px;
  --fashion-icon-leading-offset: -11px;
  color: #4f4b53;
}
[data-attribute='warm'] {
  --fashion-icon-leading-offset: -6px;
  color: #632485;
}
</style>
