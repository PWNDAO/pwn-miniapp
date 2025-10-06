<script setup lang="ts">
import type { DataTableRowSelectEvent } from 'primevue/datatable'
import type { TableColumn, TableItem } from '~/types'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{
  items: TableItem[]
  columns: TableColumn[]
  title: string
  hideHeader?: boolean
  rollable?: boolean
  activeLoans?: boolean
  grayTitle?: boolean
}>()

const router = useRouter()
const loading = ref(false)
const isOpen = ref(true)

onMounted(() => {
  loading.value = false
})

function navigateTo(event: DataTableRowSelectEvent<any>) {
  if (event.data.link) {
    router.push(event.data.link)
  }
}

function toggleOpen() {
  isOpen.value = !isOpen.value
}

const iconStyle = computed(() => ({
  transform: isOpen.value ? 'rotate(180deg)' : 'rotate(0deg)',
}))
</script>

<template>
  <div border-1px border-app-border border-l-solid border-r-solid border-t-solid>
    <div
      flex cursor-pointer items-center gap-6px border-b-1px border-app-border border-b-solid px-8px py-4px
      @click="toggleOpen"
    >
      <span :class="props.grayTitle ? 'text-app-inactive' : 'text-app-active'" text-14px screener>{{ props.title }}</span>
      <i v-if="rollable" i-pwn-more h-10px w-10px class="transition-transform duration-300" :style="iconStyle" />
    </div>
    <transition name="roll">
      <div v-if="isOpen">
        <DataTable
          selection-mode="single"
          :value="props.items" :rows="10" data-key="asset" :loading="loading" :show-headers="!props.hideHeader"
          :pt="{
            column: {
              headerCell: {
                class: ['border-b-dashed border-b-2px border-b-app-border'],
              },
            },
          }"
          @row-select="navigateTo"
        >
          <template #empty>
            No data found.
          </template>
          <template #loading>
            Loading data. Please wait.
          </template>
          <Column
            v-for="col in props.columns" :key="col.field" :sortable="col.sortable"
            class="border-color-app-border bg-app-background py-16px pl-10px"
            :style="props.activeLoans ? 'padding: 10px;' : 'min-width: 12rem;'"
          >
            <template v-if="!props.hideHeader" #header>
              <div v-if="col.field !== 'action'" flex items-center justify-start>
                <span text-14px text-app-inactive screener>{{ col.header }}</span>
              </div>
            </template>
            <template #sorticon="{ sortOrder }">
              <div v-if="col.field !== 'action'" flex>
                <i v-if="sortOrder === 0" i-pwn-sort h-12px w-12px />
                <i v-else-if="sortOrder === 1" i-pwn-sort h-12px w-12px rotate-180 />
                <i v-else-if="sortOrder === -1" i-pwn-sort h-12px w-12px />
              </div>
            </template>
            <template #body="{ data }">
              <!-- Asset type cell -->
              <div
                v-if="col.special === 'asset'"
                flex cursor-pointer items-center justify-start gap-4px
                :style="props.columns.length === 1 ? 'width: max-content;' : 'width: 300px;'"
              >
                <div v-if="data.logo" relative mr-4px flex items-center justify-center>
                  <img :src="data.logo" h-16px w-16px>
                </div>
                <span text-14px text-app-active>{{ data.asset }}</span>
                <span v-if="data.desc" text-14px text-app-inactive>({{ data.desc }})</span>
                <!-- <i v-if="data.verified" i-pwn-check h-10px w-25px /> -->
                <!-- <i v-if="data.eye" i-tokens-eye h-10px w-10px /> -->
              </div>

              <!-- Strategy type cell -->
              <div
                v-else-if="col.field === 'strategy'" w-300px flex cursor-pointer items-center justify-start gap-4px
                @click="navigateTo(data.link)"
              >
                <div relative mr-4px flex flex-col items-start justify-center gap-2px>
                  <div flex items-center justify-start gap-4px>
                    <span text-14px text-app-active>{{ data.strategy }}</span>
                    <i i-pwn-strategy ml-2px h-16px w-16px />
                  </div>
                  <span text-14px text-app-inactive>{{ data.desc }}</span>
                </div>
              </div>

              <!-- Loans asset type cell -->
              <div
                v-else-if="col.special === 'loans'" w-300px flex cursor-pointer items-center justify-start gap-4px
                @click="navigateTo(data.link)"
              >
                <div relative mr-4px flex items-start justify-center gap-5px>
                  <img :src="data.logo" mt-2px h-16px w-16px>
                  <div flex flex-col>
                    <span text-14px text-app-active>
                      {{ data.asset.amount }} {{ data.asset.asset }}
                    </span>
                    <span text-14px text-app-inactive>{{ data.asset.value }}</span>
                  </div>
                </div>
              </div>

              <!-- Credit type cell -->
              <div v-else-if="col.field === 'credit'">
                <div flex items-start justify-start gap-4px>
                  <img :src="data.credit.logo" :alt="data.credit.asset" mt-2px h-16px w-16px>
                  <div flex flex-col>
                    <span text-14px text-app-active>{{ data.credit.amount }}</span>
                    <span text-12px text-app-inactive>{{ data.credit.value }}</span>
                  </div>
                  <span text-14px text-app-active>{{ data.credit.asset }}</span>
                </div>
              </div>

              <!-- Soft type cell -->
              <div v-else-if="col.field === 'soft'">
                <div flex items-start justify-start gap-4px>
                  <img :src="data.soft.logo" :alt="data.soft.asset" mt-2px h-16px w-16px>
                  <div flex flex-col>
                    <span text-14px text-app-active>{{ data.soft.amount }}</span>
                    <span text-12px text-app-inactive>{{ data.soft.value }}</span>
                  </div>
                  <span text-14px text-app-active>{{ data.soft.asset }}</span>
                </div>
              </div>

              <!-- Collateral type cell -->
              <div v-else-if="col.field === 'collateral'">
                <div flex items-start justify-start gap-4px>
                  <i
                    v-for="item in data.collateral" :key="item.logo" :class="item.logo" mt-2px h-16px w-16px
                    cursor-pointer @click="navigateTo(item.link)"
                  />
                </div>
              </div>

              <!-- Curator type cell -->
              <div v-else-if="col.field === 'curator'">
                <div flex items-start justify-start gap-4px>
                  <i
                    :class="data.curator.logo" mt-2px h-16px w-16px cursor-pointer
                    @click="navigateTo(data.curator.link)"
                  />
                  <span text-14px text-app-active>{{ data.curator.title }}</span>
                </div>
              </div>

              <!-- Utilized type cell -->
              <div v-else-if="col.field === 'utilized' && typeof data.utilized === 'object'">
                <div flex items-start justify-start gap-4px>
                  <i :class="data.utilized.logo" mt-2px h-16px w-16px />
                  <div flex flex-col>
                    <span text-14px text-app-active>{{ data.utilized.amount }}</span>
                    <span text-12px text-app-inactive>{{ data.utilized.value }}</span>
                  </div>
                  <span text-14px text-app-active>{{ data.utilized.asset }}</span>
                </div>
              </div>

              <!-- Status type cell -->
              <div v-else-if="col.field === 'status'">
                <div flex items-center justify-start gap-6px>
                  <div
                    v-if="data.status.type === 'active'" mb-3px h-15px w-15px flex items-center justify-center
                    rounded-full bg-green
                  />
                  <span text-14px text-app-active>{{ data.status.title }}</span>
                </div>
              </div>

              <!-- Action type cell -->
              <div v-else-if="col.field === 'action'">
                <Button
                  :class="data.action.type === 'cancel'
                    ? 'app-base-button-cancel h-26px w-115px'
                    : 'app-base-button h-32px w-62px'" p-0 text-14px @click="navigateTo(data.action.link)"
                >
                  {{ data.action.title }}
                </Button>
              </div>

              <!-- Default rendering -->
              <div v-else>
                <div v-if="Array.isArray(data[col.field])" flex flex-col>
                  <span text-14px text-app-active>{{ data[col.field][0] }}</span>
                  <span text-14px text-app-inactive>{{ data[col.field][1] }}</span>
                </div>
                <span v-else text-14px text-app-active>{{ data[col.field] }}</span>
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.roll-enter-active,
.roll-leave-active {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
  transform-origin: top;
}

.roll-enter {
  transform: rotateX(-90deg);
  opacity: 0;
}

.roll-enter-to {
  transform: rotateX(0deg);
  opacity: 1;
}

.roll-leave {
  transform: rotateX(0deg);
  opacity: 1;
}

.roll-leave-to {
  transform: rotateX(-90deg);
  opacity: 0;
}
</style>
