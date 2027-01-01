<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

// Numbered pages, drawn by Paradise UI: <NumberedPages v-model="page" :total="120" :size="25" noun="orders" />
const page = defineModel<number>({ required: true });
const props = withDefaults(defineProps<{ total: number; size?: number; noun?: string }>(), {
  size: 25,
  noun: "rows",
});
const box = ref<HTMLElement>();
const draw = () => {
  if (box.value)
    Paradise.pages(box.value, { ...props, page: page.value, go: (to) => (page.value = to) });
};
onMounted(draw);
watch([page, props], draw);
</script>

<template>
  <div ref="box"></div>
</template>
