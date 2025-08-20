<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="store.toggleDrawer" />
        <q-toolbar-title>Fin01</q-toolbar-title>
        <q-space />

        <div class="row q-gutter-sm items-center no-wrap">
          <q-btn
            :unelevated="true"
            :color="store.activeTop === 'market' ? 'primary' : 'grey-4'"
            :text-color="store.activeTop === 'market' ? 'white' : 'grey-8'"
            label="Market"
            @click="store.setActiveTop('market')"
          />
          <q-btn
            :unelevated="true"
            :color="store.activeTop === 'ticker' ? 'primary' : 'grey-4'"
            :text-color="store.activeTop === 'ticker' ? 'white' : 'grey-8'"
            label="Ticker"
            @click="store.setActiveTop('ticker')"
          />

          <q-btn round dense flat type="a" href="https://github.com/sponsors/pratik227" target="_blank">
            <i class="fa fa-heart fa-2x"></i>
          </q-btn>
          <q-btn round dense flat><i class="fa fa-gear"></i></q-btn>
          <q-btn round dense flat><i class="fa-solid fa-home"></i></q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="store.leftDrawerOpen"
      show-if-above
      bordered
      :width="280"
      class="column no-wrap"
    >
      <!-- Market drawer content -->
      <div v-if="store.activeTop === 'market'" class="q-pa-sm text-grey-7">
        <div class="text-h6 q-mb-sm">Market</div>
        <div>Market-wide content goes here.</div>
      </div>

      <!-- Ticker drawer content -->
      <div v-else class="column fit q-pa-xs side-split">
        <SymbolList class="left-pane" />
        <ActionList class="right-pane" />
      </div>
    </q-drawer>

    <q-page-container>
      <q-page class="q-pa-md">
        <ResultsPanel />
      </q-page>
      <q-page class="q-pa-md">
        <MainChart />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useTickerStore } from '../stores/ticker'
import SymbolList from '../components/SymbolList.vue'
import ActionList from '../components/ActionList.vue'
import ResultsPanel from '../components/ResultsPanel.vue'
import MainChart from '../components/MainChart.vue'

//import { useTickerStore } from '@/stores/ticker'
//import SymbolList from '@/components/SymbolList.vue'
//import ActionList from '@/components/ActionList.vue'
//import ResultsPanel from '@/components/ResultsPanel.vue'

const store = useTickerStore()
</script>

<style scoped>
/* keep your 4px gap + balanced columns in drawer */
.side-split {
  display: grid;
  grid-template-columns: 1fr 1.6fr;
  gap: 4px;   /* requested 4px */
  height: 100%;
}
.left-pane, .right-pane {
  display: flex;
  flex-direction: column;
}
</style>
