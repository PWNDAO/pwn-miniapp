<script setup lang="ts">
import type { TableColumn } from '~/types'
import { storeToRefs } from 'pinia'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { useWalletStore } from '~/stores/useWalletStore'

const { activePage } = storeToRefs(useMyLoansStore())
const { getYourLendingTable, getYourBorrowingTable } = storeToRefs(useMyLoansStore())
const { shortenAddress } = storeToRefs(useWalletStore())

const { fetchLendingBorrowing } = useMyLoansStore()

onMounted(() => {
  fetchLendingBorrowing()
})

const activeLoansColumns = ref<TableColumn[]>([
  {
    field: 'id',
    header: 'ID',
    sortable: false,
  },
  {
    field: 'value',
    header: 'Value',
    sortable: false,
  },
  {
    field: 'maturity',
    header: 'Maturity',
    sortable: false,
  },
])

// const activeOffersColumns = ref<TableColumn[]>([
//   {
//     field: 'id',
//     header: 'Strat ID',
//     sortable: false,
//   },
//   {
//     field: 'value',
//     header: 'Value',
//     sortable: false,
//   },
// ])

async function handleRepay() {
  console.warn('repay')
}

async function handleClaim() {
  console.warn('claim')
}

async function handleStop() {
  console.warn('stop')
}
</script>

<template>
  <div flex flex-col>
    <div flex flex-col gap-4px px-15px text-center>
      <span text-16px text-app-active font-400 screener>{{ shortenAddress }}</span>
      <!-- <span text-12px text-app-active font-400 screener>
        {{ shortenAddress }}
      </span> -->
    </div>
    <div mx-15px my-12px h-1px w-auto bg-app-border />
    <div mt-15px>
      <div w-full flex justify-between border-1px border-app-border border-b-solid px-20px>
        <div :class="activePage === 'lending' ? 'home-tab-active' : 'home-tab'" @click="activePage = 'lending'">
          <span text-16px text-app-green font-400>Lending</span>
        </div>
        <div :class="activePage === 'borrowing' ? 'home-tab-active' : 'home-tab'" @click="activePage = 'borrowing'">
          <span text-16px text-app-green font-400>Borrowing</span>
        </div>
      </div>
      <div mt-17px px-20px>
        <AllStatus @repay="handleRepay" @claim="handleClaim" @stop="handleStop" />
        <BasicTable
          v-if="activePage === 'lending' && getYourLendingTable.length > 0" :items="getYourLendingTable" :columns="activeLoansColumns"
          title="Active Loans" :rollable="false" active-loans mt-15px
        />
        <BasicTable
          v-if="activePage === 'borrowing' && getYourBorrowingTable.length > 0" :items="getYourBorrowingTable" :columns="activeLoansColumns"
          title="Active Loans" :rollable="false" active-loans mt-15px
        />
        <!-- <BasicTable
          v-if="activePage === 'lending' && getActiveLendingOffersTable.length > 0" :items="getActiveLendingOffersTable"
          :columns="activeOffersColumns" title="Active Offers" :rollable="false" active-loans mt-15px
        />
        <BasicTable
          v-if="activePage === 'borrowing' && getActiveBorrowingOffersTable.length > 0" :items="getActiveBorrowingOffersTable"
          :columns="activeOffersColumns" title="Active Requests" :rollable="false" active-loans mt-15px
        /> -->
      </div>
    </div>
  </div>
</template>

<style scoped></style>
