<script setup lang="ts">
import type { Strategy } from '@pwndao/v1-core'
import type { TableColumn, TableItem } from '~/types'

const props = defineProps<{
  strategy: Strategy
}>()

const creditAssetsColumns = ref<TableColumn[]>([
  {
    field: 'asset',
    header: 'Assets (a-z)',
    sortable: true,
    special: 'asset',
  },
])

const creditAssets = ref<TableItem[]>([
  ...props.strategy.terms.creditAssets.map(creditAsset => ({
    logo: creditAsset.icon,
    asset: creditAsset.symbol,
    verified: true,
    desc: creditAsset.name,
    link: '#',
  })),
])

const collateralAssetsColumns = ref<TableColumn[]>([
  {
    field: 'asset',
    header: 'Assets (a-z)',
    sortable: true,
    special: 'asset',
  },
])

const collateralAssets = ref<TableItem[]>([
  ...props.strategy.terms.collateralAssets.map(collateralAsset => ({
    logo: collateralAsset.icon,
    asset: collateralAsset.symbol,
    verified: true,
    desc: collateralAsset.name,
    link: '#',
  })),
])

// const collateralAssets = ref<TableItem[]>([
//   {
//     logo: 'i-tokens-ezETH',
//     asset: 'ezETH',
//     verified: true,
//     eye: true,
//     desc: 'renzoETH',
//     apr: '10%',
//     supplied: [
//       '100,000',
//       '$100,000',
//     ],
//     utilized: '10%',
//     available: [
//       '30,000',
//       '$30,000',
//     ],
//     totalUtilized: '5%',
//     link: '#',
//   },
//   {
//     logo: eETHLogo,
//     asset: 'eETH',
//     verified: true,
//     eye: true,
//     desc: 'Ethereum',
//     apr: '20%',
//     supplied: [
//       '200,000',
//       '$200,000',
//     ],
//     utilized: '30%',
//     available: [
//       '40,000',
//       '$40,000',
//     ],
//     totalUtilized: '20%',
//     link: '#',
//   },
// ])

// const columnsYS = ref<TableColumn[]>([
//   {
//     field: 'asset',
//     header: 'Assets (a-z)',
//     sortable: true,
//     special: 'asset',
//   },
//   {
//     field: 'supplied',
//     header: 'Supplied Ammount',
//     sortable: true,
//   },
//   {
//     field: 'available',
//     header: 'Available Amount',
//     sortable: true,
//   },
//   {
//     field: 'utilized',
//     header: 'Utilized',
//     sortable: true,
//   },
//   {
//     field: 'expires',
//     header: 'Expires',
//     sortable: true,
//   },
//   {
//     field: 'action',
//     header: 'Action',
//     sortable: false,
//   },
// ])

// const yourSupply = ref<TableItem[]>([
//   {
//     logo: 'i-tokens-usdc',
//     asset: 'USDC',
//     verified: true,
//     eye: true,
//     desc: 'Circle USD',
//     apr: '',
//     supplied: [
//       '100,000',
//       '$100,000',
//     ],
//     utilized: [
//       '30,000',
//       '$30,000',
//     ],
//     available: [
//       '30,000',
//       '$30,000',
//     ],
//     expires: '3d 8h 23m',
//     link: '#',
//     action: {
//       type: 'cancel',
//       title: 'Cancel Supply',
//       link: '#',
//     },
//   },
// ])

// const columnsLoansCreatedByStrategy = ref<TableColumn[]>([
//   {
//     field: 'asset',
//     header: 'Assets (a-z)',
//     sortable: true,
//     special: 'loans',
//   },
//   {
//     field: 'credit',
//     header: 'Credit',
//     sortable: true,
//   },
//   {
//     field: 'ltv',
//     header: 'LTV',
//     sortable: true,
//   },
//   {
//     field: 'apr',
//     header: 'Fixed APR',
//     sortable: true,
//   },
//   {
//     field: 'duration',
//     header: 'Duration',
//     sortable: true,
//   },
//   {
//     field: 'expiration',
//     header: 'Expiration',
//     sortable: true,
//   },
//   {
//     field: 'status',
//     header: 'Status',
//     sortable: false,
//   },
//   {
//     field: 'action',
//     header: 'Action',
//     sortable: false,
//   },
// ])
// const loansCreatedByStrategy = ref<TableItem[]>([
//   {
//     logo: 'i-tokens-ezETH',
//     asset: {
//       amount: '5',
//       asset: 'ezETH',
//       value: '$100,000',
//     },
//     credit: {
//       logo: 'i-tokens-dai',
//       asset: 'DAI',
//       amount: '100,000',
//       value: '$100,000',
//     },
//     ltv: '5%',
//     apr: '100%',
//     duration: '30d',
//     expiration: '3d 8h 23m',
//     status: {
//       type: 'active',
//       title: 'Active',
//     },
//     link: '#',
//     action: {
//       type: 'repay',
//       title: 'Repay',
//       link: '#',
//     },
//   },
// ])

// const columnsSoft = ref<TableColumn[]>([
//   {
//     field: 'strategy',
//     header: 'Name',
//     sortable: true,
//   },
//   {
//     field: 'soft',
//     header: 'Soft Supplying',
//     sortable: true,
//   },
//   {
//     field: 'utilized',
//     header: 'Utilized',
//     sortable: true,
//   },
//   {
//     field: 'apr',
//     header: 'APR',
//     sortable: true,
//   },
//   {
//     field: 'collateral',
//     header: 'Collateral',
//     sortable: true,
//   },
//   {
//     field: 'curator',
//     header: 'Curator',
//     sortable: true,
//   },
//   {
//     field: 'action',
//     header: 'Action',
//     sortable: false,
//   },
// ])

// const softSupplying = ref<TableItem[]>([
//   {
//     strategy: 'Staked ETH',
//     desc: 'Strategy #004',
//     soft: {
//       logo: 'i-tokens-dai',
//       asset: 'DAI',
//       amount: '100,000',
//       value: '$100,000',
//     },
//     utilized: {
//       logo: 'i-tokens-dai',
//       asset: 'DAI',
//       amount: '100,000',
//       value: '$100,000',
//     },
//     apr: '25%',
//     collateral: [{
//       logo: 'i-tokens-ezETH',
//       link: '#',
//     }, {
//       logo: 'i-tokens-usdc',
//       link: '#',
//     }, {
//       logo: 'i-tokens-usdt',
//       link: '#',
//     }],
//     curator: {
//       logo: 'i-tokens-guantlet',
//       title: 'Guantlet',
//       link: '#',
//     },
//     link: '#',
//     action: {
//       type: 'cancel',
//       title: 'Cancle',
//       link: '#',
//     },
//   },
// ])
</script>

<template>
  <div cursor-pointer border-1px border-app-border border-solid px-8px py-16px>
    <span text-16px text-app-active screener>Strategy Allocation</span>
    <div mt-16px border-1px border-app-border border-solid>
      <BasicTable :items="creditAssets" :columns="creditAssetsColumns" title="Credit" />
    </div>
    <div mt-16px border-1px border-app-border border-solid>
      <BasicTable :items="collateralAssets" :columns="collateralAssetsColumns" title="Collateral" />
    </div>
    <!-- <div mt-16px border-1px border-app-border border-solid>
      <BasicTable :items="yourSupply" :columns="columnsYS" title="Your Supply" />
    </div>
    <div mt-16px border-1px border-app-border border-solid>
      <BasicTable :items="loansCreatedByStrategy" :columns="columnsLoansCreatedByStrategy" title="Loans Created By Strategy" />
    </div>
    <div mt-16px border-1px border-app-border border-solid>
      <BasicTable :items="softSupplying" :columns="columnsSoft" title="Soft Supplying" />
    </div> -->
  </div>
</template>

<style scoped>

</style>
