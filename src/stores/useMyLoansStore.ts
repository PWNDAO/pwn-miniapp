import type { PaginatedProposalAndLoanListSchemaWorkaroundList, ProposalAndLoanListParams } from '@pwndao/api-sdk'
import type { Strategy } from '@pwndao/v1-core'
import type { AssetPrice, Loan, LoanDetail, Proposal, StrategyStats, TableItem } from '~/types'
import { fetchAssetPrice, loanDetail, proposalAndLoanList, thesisDetail } from '@pwndao/api-sdk'
import moment from 'moment'
import { defineStore, storeToRefs } from 'pinia'
import { formatUnits } from 'viem'
import { computed, ref } from 'vue'
import { useWalletStore } from '~/stores/useWalletStore'
import { formatNumber, getPriceInUSD } from '~/utils'

export const useMyLoansStore = defineStore('myLoans', () => {
  const activePage = ref<'lending' | 'borrowing'>('lending')
  const loans = ref<Loan[]>([])
  const strategyLoansLending = ref<Loan[]>([])
  const strategyLoansBorrowing = ref<Loan[]>([])
  const loansAssetPrices = ref<AssetPrice[]>([])
  const strategies = ref<Strategy[]>([])
  const loan = ref<LoanDetail>({} as LoanDetail)
  const proposals = ref<Proposal[]>([])
  const yourLending = ref<Proposal[]>([])
  const yourLendingOffers = ref<Proposal[]>([])
  const yourBorrowing = ref<Proposal[]>([])
  const { address, chainId, walletStats } = storeToRefs(useWalletStore())
  const creditAssetPrices = ref<AssetPrice[]>([])
  const collateralAssetPrices = ref<AssetPrice[]>([])
  const strategyStats = ref<StrategyStats>({} as StrategyStats)

  async function fetchStrategyStats(strategyId: string) {
    const strategyStatsData = await thesisDetail(strategyId, {
      user_address: address.value,
    })
    strategyStats.value = strategyStatsData
  }

  async function fetchProposals(strategyId: string) {
    const proposalsData = await proposalAndLoanList({
      relatedThesisId: strategyId,
      userAddress: address.value,
      includeProposals: true,
      includeLoans: false,
      statuses: [1, 2, 3, 4],
    })
    proposals.value = proposalsData.results ?? []
  }

  async function fetchLendingBorrowing() {
    const lendingData = await proposalAndLoanList({
      // TODO wrong chainid and negative statuses
      chains: [1],
      lenderAddress: address.value,
      includeProposals: false,
      includeLoans: true,
      statuses: [1, 2, 3, 4, -5, -6],
    })
    yourLending.value = lendingData.results ?? []

    const lendingOffersData = await proposalAndLoanList({
      chains: [chainId.value],
      lenderAddress: address.value,
      includeProposals: true,
      isOffer: true,
      includeLoans: false,
      statuses: [1, 2, 3, 4],
    })
    yourLendingOffers.value = lendingOffersData.results ?? []

    const borrowingData = await proposalAndLoanList({
      chains: [chainId.value],
      borrowerAddress: address.value,
      includeProposals: false,
      includeLoans: true,
      statuses: [1, 2, 3],
    })
    yourBorrowing.value = borrowingData.results ?? []

    loans.value = [...(lendingData.results ?? []), ...(borrowingData.results ?? []), ...(yourLendingOffers.value ?? [])]
    await fetchLoanAssetPrices(loans.value)
  }

  async function fetchLoan(onChainId: string, contractAddress: string) {
    try {
      const loansData: LoanDetail = await loanDetail(
        '1',
        contractAddress,
        onChainId,
      )
      loan.value = loansData
    }
    catch (error) {
      console.error(error)
    }
  }

  async function fetchLendingLoanByStrategy(strategyId: string) {
    const response = await proposalAndLoanList(
      {
        lenderAddress: address.value,
        relatedThesisId: strategyId,
        includeProposals: false,
        includeLoans: true,
        statuses: [1, 2, 3, 4, -5, -6],
      } as ProposalAndLoanListParams,
    ) as PaginatedProposalAndLoanListSchemaWorkaroundList
    strategyLoansLending.value = response.results ?? []
    await fetchLoanAssetPrices(strategyLoansLending.value)
  }

  async function fetchBorrowingLoanByStrategy(strategyId: string) {
    const response = await proposalAndLoanList(
      {
        borrowerAddress: address.value,
        relatedThesisId: strategyId,
        includeProposals: false,
        includeLoans: true,
        statuses: [1, 2, 3, 4, -5, -6],
      } as ProposalAndLoanListParams,
    ) as PaginatedProposalAndLoanListSchemaWorkaroundList
    strategyLoansBorrowing.value = response.results ?? []
    await fetchLoanAssetPrices(strategyLoansBorrowing.value)
  }

  async function fetchStrategyPrices(strategy: Strategy) {
    strategy.terms.creditAssets.forEach(async (creditAsset) => {
      const assetPrice = await fetchAssetPrice(creditAsset.chainId.toString(), creditAsset.address, 'null')
      creditAssetPrices.value.push({
        chainId: creditAsset.chainId.toString(),
        address: creditAsset.address,
        best_price: assetPrice.best_price,
      })
    })
    strategy.terms.collateralAssets.forEach(async (collateralAsset) => {
      const assetPrice = await fetchAssetPrice(collateralAsset.chainId.toString(), collateralAsset.address, 'null')
      collateralAssetPrices.value.push({
        chainId: collateralAsset.chainId.toString(),
        address: collateralAsset.address,
        best_price: assetPrice.best_price,
      })
    })
  }

  async function fetchLoanAssetPrices(loans: Loan[]) {
    loans.forEach(async (loan) => {
      const assetPrice = await fetchAssetPrice(loan.creditAsset.chainId.toString(), loan.creditAsset.address, 'null')
      if (!loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === loan.creditAsset.address)) {
        loansAssetPrices.value.push({
          chainId: loan.creditAsset.chainId.toString(),
          address: loan.creditAsset.address,
          best_price: assetPrice.best_price,
        })
      }
    })
  }

  const getCollateralValue = computed(() => {
    return loans.value.reduce((acc, loan) => {
      return Number.parseFloat(loan.collateralAmount)
    }, 0)
  })

  const getTotalYourSupply = computed(() => {
    return proposals.value.reduce((acc, loan) => {
      const creditAsset = loan.creditAsset
      if (!creditAsset || !loan.creditData.amount)
        return acc
      const formattedAmount = formatUnits(BigInt(loan.creditData.amount ?? 0), creditAsset.decimals ?? 18)
      const assetPrice = loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === creditAsset.address)
      const collateralPrice = getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', formattedAmount)
      return acc + Number.parseFloat(collateralPrice)
    }, 0)
  })

  const getTotalYourBorrowing = computed(() => {
    return strategyLoansBorrowing.value.reduce((acc, loan) => {
      const creditAsset = loan.creditAsset
      if (!creditAsset || !loan.creditData.amount)
        return acc
      const formattedAmount = formatUnits(BigInt(loan.creditData.amount ?? 0), creditAsset.decimals ?? 18)
      const assetPrice = loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === creditAsset.address)
      const collateralPrice = getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', formattedAmount)
      return acc + Number.parseFloat(collateralPrice)
    }, 0)
  })

  const getTotalOfOneLoan = (loan: Loan | LoanDetail) => {
    const creditAsset = loan.creditAsset
    if (!creditAsset || !loan.creditData.amount)
      return 0
    const formattedAmount = formatUnits(BigInt(loan.creditData.amount ?? 0), creditAsset.decimals ?? 18)
    const assetPrice = loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === creditAsset.address)
    const collateralPrice = getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', formattedAmount)
    return collateralPrice
  }

  const getActiveLoansLendingTable = computed<TableItem[]>(() => [
    ...strategyLoansLending.value.map(loan => ({
      id: loan.id,
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      maturity: moment((loan.expiration || 0) * 1000).fromNow(),
      link: `/loans/${loan.loanContract}/${loan.onChainId}`,
    })),
  ])

  const getActiveLoansBorrowingTable = computed<TableItem[]>(() => [
    ...strategyLoansBorrowing.value.map(loan => ({
      id: loan.id,
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      maturity: moment((loan.expiration || 0) * 1000).fromNow(),
      link: `/loans/${loan.loanContract}/${loan.onChainId}`,
    })),
  ])

  const getYourLendingTable = computed<TableItem[]>(() => [
    // .filter(loan => loan.status === 1)
    ...yourLending.value.map(loan => ({
      id: loan.id,
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      maturity: moment((loan.expiration || 0) * 1000).fromNow(),
      link: `/loans/${loan.loanContract}/${loan.onChainId}`,
    })),
  ])

  const getYourBorrowingTable = computed<TableItem[]>(() => [
    ...yourBorrowing.value.map(loan => ({
      id: loan.id,
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      maturity: moment((loan.expiration || 0) * 1000).fromNow(),
      link: `/loans/${loan.loanContract}/${loan.onChainId}`,
    })),
  ])

  const getActiveLendingOffersTable = computed<TableItem[]>(() => [
    ...yourLendingOffers.value.filter(loan => loan.status === 1).map(loan => ({
      id: loan.relatedThesisId?.toString() ?? '',
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      link: `/strategy/${loan.relatedThesisId}/supply`,
    })),
  ])

  const getActiveBorrowingOffersTable = computed<TableItem[]>(() => [
    ...yourBorrowing.value.filter(loan => loan.isOffer && loan.status === 1).map(loan => ({
      id: loan.id,
      value: `$${formatNumber(getTotalOfOneLoan(loan))}`,
      link: `#`,
    })),
  ])

  const activeBorrowedAmount = computed(() => {
    if (!strategyStats.value.creditsStats)
      return 0
    return strategyStats.value.creditsStats.reduce((acc, credit) => {
      const creditAsset = credit.creditAssetMetadata
      if (!creditAsset)
        return acc
      const formattedAmount = formatUnits(BigInt(credit.amountsStats.activeBorrowedAmount ?? 0), creditAsset.decimals ?? 18)
      const assetPrice = loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === creditAsset.address)
      const collateralPrice = getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', formattedAmount)
      return acc + Number.parseFloat(collateralPrice)
    }, 0)
  })

  const supplyUsdStrategy = computed(() => {
    if (!strategyStats.value.creditsStats)
      return 0
    return strategyStats.value.creditsStats.reduce((acc, credit) => {
      const creditAsset = credit.creditAssetMetadata
      if (!creditAsset)
        return acc
      const formattedAmount = formatUnits(BigInt(credit.amountsStats.totalAskedAmount ?? 0), creditAsset.decimals ?? 18)
      const assetPrice = loansAssetPrices.value.find(loanAssetPrice => loanAssetPrice.address === creditAsset.address)
      const collateralPrice = getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', formattedAmount)
      return acc + Number.parseFloat(collateralPrice)
    }, 0)
  })

  const supplyUsd = computed(() => {
    return walletStats.value?.loans?.lend?.active?.value?.credit?.usd ?? undefined
  })

  const debtUsd = computed(() => {
    return walletStats.value?.loans?.borrow?.active?.value?.credit?.usd ?? undefined
  })

  const activeLoansUsd = computed(() => {
    return activePage.value === 'lending'
      ? walletStats.value?.loans?.lend?.active?.value?.credit?.usd ?? undefined
      : walletStats.value?.loans?.borrow?.active?.value?.credit?.usd ?? undefined
  })

  const collateralUsd = computed(() => {
    return activePage.value === 'lending'
      ? walletStats.value?.loans?.lend?.active?.value?.collateral?.usd ?? undefined
      : walletStats.value?.loans?.borrow?.active?.value?.collateral?.usd ?? undefined
  })

  const getActiveLoansCount = computed(() => {
    return activePage.value === 'lending'
      ? walletStats.value?.loans?.lend?.active?.count ?? undefined
      : walletStats.value?.loans?.borrow?.active?.count ?? undefined
  })

  const nextDefaultTimestamp = computed(() => {
    if (activePage.value === 'lending') {
      return walletStats.value?.next_lent_loan_default
        || walletStats.value?.loans?.lend?.nextDefaultOrExpiration
    }
    else {
      return walletStats.value?.next_borrowed_loan_default
        || walletStats.value?.loans?.borrow?.nextDefaultOrExpiration
    }
  })

  const getNextDefaultCountdown = computed(() => {
    if (!nextDefaultTimestamp.value)
      return null
    const then = moment(nextDefaultTimestamp.value)
    const diff = then.diff(moment())
    if (diff <= 0)
      return '0d 0h 0m 0s'
    const d = Math.floor(diff / (1000 * 60 * 60 * 24))
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24)
    const m = Math.floor((diff / (1000 * 60)) % 60)
    const s = Math.floor((diff / 1000) % 60)
    return `${d}d ${h}h ${m}m ${s}s`
  })

  // async function freeUserNonces(revokeNonceContract: string) {
  //   const freeNonces = await freeUserNonceRetrieve(
  //     chainId.value.toString(),
  //     revokeNonceContract,
  //     address.value as string,
  //   )
  // }

  function initAfterConnect() {
    fetchLendingBorrowing()
  }

  watch(address, () => {
    if (address.value) {
      initAfterConnect()
    }
  })

  return {
    activePage,
    loans,
    proposals,
    strategies,
    loan,
    getActiveLoansCount,
    getCollateralValue,
    yourLending,
    yourBorrowing,
    supplyUsd,
    debtUsd,
    activeLoansUsd,
    collateralUsd,
    getNextDefaultCountdown,
    getTotalYourSupply,
    getTotalYourBorrowing,
    getActiveLoansLendingTable,
    getYourLendingTable,
    getYourBorrowingTable,
    getActiveBorrowingOffersTable,
    getActiveLendingOffersTable,
    yourLendingOffers,
    fetchLoan,
    fetchProposals,
    fetchLendingBorrowing,
    getTotalOfOneLoan,
    strategyLoansLending,
    strategyLoansBorrowing,
    getActiveLoansBorrowingTable,
    fetchLendingLoanByStrategy,
    fetchBorrowingLoanByStrategy,
    fetchStrategyPrices,
    creditAssetPrices,
    collateralAssetPrices,
    loansAssetPrices,
    fetchStrategyStats,
    supplyUsdStrategy,
    strategyStats,
    activeBorrowedAmount,
    // freeUserNonces,
  }
})
