<template>
  <q-card flat bordered>
    <q-card-section>
      <div class="text-h6 q-mb-xs">Results</div>
      <div class="text-grey-7 q-mb-md">
        Click any action to fetch and show its section here. Clicking the same action in the left panel will scroll to the section.
      </div>

      <div v-if="store.renderOrder.length === 0" class="text-grey-6">
        No data yet. Pick a symbol, then an action.
      </div>

      <div v-for="key in store.renderOrder" :key="key" :id="store.sectionId(key)" class="q-mb-xl">
        <div class="row items-center q-mb-sm">
          <div class="text-h6">{{ labelOf(key) }}</div>
          <q-space />
          <q-badge v-if="store.selectedSymbol" color="grey-6" text-color="white">{{ store.selectedSymbol }}</q-badge>
        </div>

        <q-banner v-if="store.errors[key]" class="bg-red-1 text-red q-mb-sm" rounded>
          {{ store.errors[key] }}
        </q-banner>

        <div v-if="store.loading[key]" class="row items-center q-gutter-sm q-mb-md">
          <q-spinner /> <span>Loading…</span>
        </div>

        <!-- News / Press Releases: clickable links -->
        <div v-if="(key === 'news' || key === 'press_releases') && Array.isArray(store.results[key]) && !store.loading[key]">
          <q-list bordered separator>
            <q-item
              v-for="(n, idx) in store.results[key]"
              :key="(n.url || n.link || n.id || idx) + key"
              tag="a"
              :href="n.url || n.link"
              target="_blank"
              rel="noopener"
              clickable
              v-ripple
              class="q-py-sm"
            >
              <q-item-section>
                <q-item-label class="text-body1">
                  {{ n.title || n.headline || 'Untitled' }}
                </q-item-label>
                <q-item-label caption class="text-grey-6">
                  {{ n.site || n.source || 'News' }}
                  <span v-if="n.publishedDate || n.date"> — {{ n.publishedDate || n.date }}</span>
                </q-item-label>
                <q-item-label caption class="ellipsis-2-lines">
                  {{ n.text || n.summary || '' }}
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <!-- Generic ARRAY renderer -->
        <div v-else-if="Array.isArray(store.results[key]) && !store.loading[key]">
          <div v-if="store.results[key].length === 0" class="text-grey-6">No items.</div>
          <q-expansion-item
            v-for="(row, idx) in store.results[key]"
            :key="key + '-row-' + idx"
            dense
            expand-icon="list"
            :label="rowLabel(key, row, idx)"
            class="q-mb-xs"
          >
            <q-markup-table dense flat bordered>
              <tbody>
                <tr v-for="(v, k) in row" :key="k">
                  <td class="kv-key">{{ k }}</td>
                  <td class="kv-val">{{ pretty(v) }}</td>
                </tr>
              </tbody>
            </q-markup-table>
          </q-expansion-item>
        </div>

        <!-- Generic OBJECT renderer -->
        <div v-else-if="store.isObject(store.results[key]) && !store.loading[key]">
          <q-markup-table dense flat bordered>
            <tbody>
              <tr v-for="(v, k) in store.results[key]" :key="k">
                <td class="kv-key">{{ k }}</td>
                <td class="kv-val">{{ pretty(v) }}</td>
              </tr>
            </tbody>
          </q-markup-table>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'
import { useTickerStore } from '../stores/ticker'
import { ACTIONS } from '../features/ticker/actions'

const store = useTickerStore()
const labels = computed(() =>
  Object.fromEntries(Object.entries(ACTIONS).map(([k, v]) => [k, v.label]))
)

function labelOf (key) { return labels.value[key] || key }
function rowLabel (key, row, idx) {
  const fn = ACTIONS[key]?.rowLabel
  return fn ? fn(row, idx) : (`Item #${idx + 1}`)
}
function pretty (v) { return store.pretty(v) }
</script>

<style scoped>
.kv-key {
  white-space: nowrap;
  font-weight: 600;
  width: 30%;
  vertical-align: top;
}
.kv-val {
  width: 70%;
  word-break: break-word;
}
.ellipsis-2-lines {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
