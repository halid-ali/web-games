<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const props = defineProps<{ code: string }>();
const { isDark } = useData();
const svg = ref('');
const failed = ref(false);

const LIGHT = {
  primaryColor: '#ffffff',
  primaryTextColor: '#1c1c1f',
  primaryBorderColor: '#378ADD',
  secondaryColor: '#E6F1FB',
  tertiaryColor: '#efeff1',
  lineColor: '#76767d',
  textColor: '#1c1c1f',
  edgeLabelBackground: '#f6f6f7',
  clusterBkg: '#efeff1',
  clusterBorder: '#d4d4d8',
  noteBkgColor: '#E6F1FB',
  noteBorderColor: '#378ADD',
};
const DARK = {
  primaryColor: '#202024',
  primaryTextColor: '#ececee',
  primaryBorderColor: '#378ADD',
  secondaryColor: '#0C447C',
  tertiaryColor: '#1b1b1e',
  lineColor: '#8e8e95',
  textColor: '#ececee',
  edgeLabelBackground: '#161618',
  clusterBkg: '#1b1b1e',
  clusterBorder: '#3a3a40',
  noteBkgColor: '#0C447C',
  noteBorderColor: '#85B7EB',
};

let seq = 0;
async function render() {
  try {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      // A concrete font stack so Mermaid measures labels with the font they are drawn in.
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      themeVariables: isDark.value ? DARK : LIGHT,
      // Tighter sequence diagrams so they keep a readable text size in the content column.
      sequence: { actorMargin: 40, width: 110, height: 40, messageMargin: 28, mirrorActors: false },
    });
    const id = `mermaid-${Date.now()}-${seq++}`;
    svg.value = (await mermaid.render(id, decodeURIComponent(props.code))).svg;
    failed.value = false;
  } catch {
    failed.value = true;
  }
}

onMounted(render);
watch(isDark, render);
</script>

<template>
  <div class="mermaid-box">
    <p v-if="failed" class="mermaid-error">Diyagram çizilemedi.</p>
    <div v-else v-html="svg" />
  </div>
</template>
