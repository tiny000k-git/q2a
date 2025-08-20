<template>
  <q-list class="fit bg-grey-1 rounded-borders" separator>
    <q-item
      v-for="sym in items"
      :key="sym"
      clickable
      @click="onClick(sym)"
      :active="sym === store.selectedSymbol"
      active-class="bg-primary text-white"
    >
      <q-item-section>{{ sym }}</q-item-section>
    </q-item>
  </q-list>
</template>

<script setup>
import { computed } from 'vue'
import { useTickerStore } from '../stores/ticker'

const store = useTickerStore()
const items = computed(() => store.filteredSymbols)

function onClick (sym) {
  store.selectSymbol(sym)
}
</script>

<style scoped>
/* optional: tighten spacing a bit */
.q-item {
  min-height: 40px;
}
</style>
