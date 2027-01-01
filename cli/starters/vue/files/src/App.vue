<script setup lang="ts">
import { computed, ref } from "vue";
import OrderTable from "./components/OrderTable.vue";
import { download, FIRST, newOrder, STYLES, tonsOf } from "./orders";

const orders = ref(FIRST);
const open = computed(() => orders.value.filter((o) => o.state === "open"));
const late = computed(() => orders.value.filter((o) => o.state === "late"));
const customer = ref("");
const tons = ref<number | "">("");
const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const print = () => window.print();

// A form that is not right does not come here: Paradise UI shows the errors under the fields.
function saveOrder() {
  const order = newOrder(orders.value, customer.value, Number(tons.value));
  orders.value = [order, ...orders.value];
  customer.value = "";
  tons.value = "";
  Paradise.close("new-order");
  Paradise.toast({ title: "Order saved", text: order.id, variant: "success" });
}
function saveCustomer(e: Event) {
  (e.target as HTMLFormElement).reset();
  Paradise.toast({ title: "Customer saved", variant: "success" });
}
</script>

<template>
  <header class="pd-top-bar">
    <b class="brand">{{title}}</b>
    <span class="pd-space"></span>
    <select class="pd-select look" data-size="sm" data-pd-look="style" aria-label="Style">
      <option v-for="s in STYLES" :key="s" :value="s">{{ upper(s) }}</option>
    </select>
    <button class="pd-button" data-variant="ghost" data-size="icon-sm" type="button" data-pd-look="mode" aria-label="Dark">
      <span class="pd-icon" data-icon="mode"></span>
    </button>
  </header>

  <main class="page">
    <div class="pd-page-header">
      <div>
        <h1 class="pd-page-title">Orders</h1>
        <p class="pd-page-note">Invented for this example</p>
      </div>
      <div class="pd-actions">
        <button class="pd-button" data-variant="outline" type="button" popovertarget="actions">Actions</button>
        <div id="actions" class="pd-menu" popover>
          <button class="pd-menu-item" type="button" @click="print">
            <span class="pd-icon" data-icon="printer"></span>
            Print the list
            <kbd class="pd-menu-keys">Ctrl P</kbd>
          </button>
          <button class="pd-menu-item" type="button" @click="download(orders)">
            <span class="pd-icon" data-icon="download"></span>
            Download as CSV
          </button>
          <hr class="pd-menu-line" />
          <button
            class="pd-menu-item"
            type="button"
            data-variant="destructive"
            @click="orders = orders.filter((o) => o.state !== 'sent')"
          >
            <span class="pd-icon" data-icon="trash"></span>
            Remove sent orders
          </button>
        </div>
        <button class="pd-button" type="button" commandfor="new-order" command="show-modal">
          <span class="pd-icon" data-icon="plus"></span>
          New order
        </button>
      </div>
    </div>

    <div class="columns">
      <section class="pd-card">
        <header class="pd-card-header">
          <h2 class="pd-card-title">Latest orders</h2>
          <p class="pd-card-text">{{ orders.length }} orders, {{ tonsOf(orders) }} tons</p>
        </header>
        <div class="pd-tabs orders">
          <div class="pd-tabs-bar">
            <div class="pd-tabs-list" role="tablist" aria-label="Which orders">
              <button class="pd-tab" role="tab" type="button" aria-selected="true" aria-controls="all">All</button>
              <button class="pd-tab" role="tab" type="button" aria-selected="false" aria-controls="open">Open</button>
              <button class="pd-tab" role="tab" type="button" aria-selected="false" aria-controls="late">Late</button>
            </div>
          </div>
          <div id="all" class="pd-tab-panel" role="tabpanel"><OrderTable :orders="orders" /></div>
          <div id="open" class="pd-tab-panel" role="tabpanel" hidden><OrderTable :orders="open" /></div>
          <div id="late" class="pd-tab-panel" role="tabpanel" hidden><OrderTable :orders="late" /></div>
        </div>
      </section>

      <form class="pd-card" @submit.prevent="saveCustomer">
        <header class="pd-card-header">
          <h2 class="pd-card-title">New customer</h2>
        </header>
        <div class="pd-card-body fields">
          <div class="pd-field">
            <label class="pd-label" for="company">Company</label>
            <input id="company" class="pd-input" name="company" required autocomplete="organization" />
            <p class="pd-error">Write the name of the company</p>
          </div>
          <div class="pd-field">
            <label class="pd-label" for="mail">Mail</label>
            <input id="mail" class="pd-input" name="mail" type="email" required placeholder="name@example.com" />
            <p class="pd-help">Invoices go here</p>
            <p class="pd-error">Write a mail address with an @ in it</p>
          </div>
          <div class="pd-field">
            <label class="pd-label" for="terms">Payment</label>
            <select id="terms" class="pd-select" name="terms" required>
              <option value="" disabled selected hidden>Choose one</option>
              <option value="30">30 days</option>
              <option value="45">45 days</option>
              <option value="0" data-note="2% less">In advance</option>
            </select>
            <p class="pd-error">Choose when they pay</p>
          </div>
        </div>
        <footer class="pd-card-footer">
          <span class="pd-space"></span>
          <button class="pd-button" data-variant="ghost" type="reset">Clear</button>
          <button class="pd-button" type="submit">Save customer</button>
        </footer>
      </form>
    </div>
  </main>

  <dialog id="new-order" class="pd-dialog">
    <form @submit.prevent="saveOrder">
      <div class="pd-dialog-header">
        <h2 class="pd-dialog-title">New order</h2>
        <p class="pd-dialog-text">It is due in two weeks. You can change that later.</p>
      </div>
      <div class="pd-dialog-body fields">
        <div class="pd-field">
          <label class="pd-label" for="customer">Customer</label>
          <input id="customer" v-model="customer" class="pd-input" name="customer" required autocomplete="off" />
          <p class="pd-error" data-reserve>Write who it is for</p>
        </div>
        <div class="pd-field">
          <label class="pd-label" for="tons">Weight in tons</label>
          <input id="tons" v-model="tons" class="pd-input" name="tons" type="number" min="0.1" max="500" step="0.1" required />
          <p class="pd-error" data-reserve>Write a number between 0.1 and 500</p>
        </div>
      </div>
      <div class="pd-dialog-footer">
        <button class="pd-button" data-variant="outline" type="button" commandfor="new-order" command="close">Cancel</button>
        <button class="pd-button" type="submit">Save order</button>
      </div>
    </form>
    <button class="pd-button pd-dialog-close" data-variant="ghost" data-size="icon-sm" type="button" commandfor="new-order" command="close" aria-label="Close">
      <span class="pd-icon" data-icon="x"></span>
    </button>
  </dialog>
</template>
