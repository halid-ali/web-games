<script setup lang="ts">
import { withBase } from 'vitepress';
import { ICONS } from '../icons';

defineProps<{ items: { title: string; text: string; link: string; icon?: string }[] }>();

const href = (link: string) => (/^https?:/.test(link) ? link : withBase(link));
</script>

<template>
  <div class="link-cards">
    <a v-for="item in items" :key="item.link" class="link-card" :href="href(item.link)">
      <span v-if="item.icon" class="link-card-icon" v-html="ICONS[item.icon] ?? ''" />
      <span class="link-card-title">{{ item.title }}</span>
      <span class="link-card-text">{{ item.text }}</span>
    </a>
  </div>
</template>
