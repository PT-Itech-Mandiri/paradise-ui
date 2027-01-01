<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { day, type Order, STATE } from "../orders";
import NumberedPages from "./NumberedPages.vue";

const SIZE = 6;
const props = defineProps<{ orders: Order[] }>();
const wanted = ref(1);
// A list that got shorter has no such page any more.
const page = computed({
  get: () => Math.min(wanted.value, Math.max(1, Math.ceil(props.orders.length / SIZE))),
  set: (to) => (wanted.value = to),
});
// A new one comes in at the top, so that is where to look.
watch(
  () => props.orders[0]?.id,
  () => (wanted.value = 1),
);
const shown = computed(() => props.orders.slice((page.value - 1) * SIZE, page.value * SIZE));
</script>

<template>
  <div class="pd-table-frame">
    <div class="pd-table-box" role="region" aria-label="Orders" tabindex="0">
      <table class="pd-table" aria-label="Orders">
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col">Customer</th>
            <th scope="col" data-align="end">Tons</th>
            <th scope="col">Due</th>
            <th scope="col">State</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in shown" :key="o.id">
            <td>
              <b>{{ o.id }}</b>
            </td>
            <td>{{ o.customer }}</td>
            <td data-align="end">{{ o.tons.toFixed(1) }}</td>
            <td>{{ day(o.due) }}</td>
            <td>
              <span class="pd-badge" data-dot :data-variant="STATE[o.state][1]">{{ STATE[o.state][0] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <NumberedPages v-if="orders.length > SIZE" v-model="page" class="pages" :total="orders.length" :size="SIZE" noun="orders" />
</template>
