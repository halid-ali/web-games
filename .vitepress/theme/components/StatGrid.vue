<script setup lang="ts">
import { ICONS } from '../icons';

defineProps<{
  items: {
    label: string;
    value: string | number;
    icon?: string;
    tone?: 'tip' | 'warning' | 'danger' | 'brand';
  }[];
}>();
</script>

<template>
  <div class="stat-grid">
    <div v-for="item in items" :key="item.label" class="stat" :class="item.tone">
      <div class="stat-label">
        <span v-if="item.icon" class="stat-icon" v-html="ICONS[item.icon] ?? ''" />
        {{ item.label }}
      </div>
      <div class="stat-value">{{ item.value }}</div>
    </div>
  </div>
</template>
