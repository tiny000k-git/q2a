<template>
  <div class="right-pane">
    <div class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle2">Actions</div>
      <q-badge v-if="store.selectedSymbol" color="primary" align="middle">{{ store.selectedSymbol }}</q-badge>
    </div>

    <q-list bordered separator class="fit">
      <q-item
        v-for="act in store.actionsForSymbol"
        :key="act.key"
        clickable v-ripple dense
        :active="store.selectedAction === act.key"
        class="action-item"
        @click="store.runAction(act.key)"
      >
        <q-item-section>
          <q-item-label class="action-text">{{ act.label }}</q-item-label>
        </q-item-section>
        <q-item-section side><q-icon name="chevron_right" /></q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup>
import { useTickerStore } from '../stores/ticker'
const store = useTickerStore()
</script>

<style scoped>
.action-item { min-height: 34px; }
.action-text { font-size: 13px; }
/* Ensure list fits pane width */
.q-list.fit { width: 100%; }
</style>
