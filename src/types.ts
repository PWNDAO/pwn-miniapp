import type { AssetPriceAndTaskStatusSchemaBestPrice, ERC20AssetSchemaWithBalance, LoanDetailSchemaWorkaround, ProposalAndLoanListSchemaWorkaround, ThesisSchemaWorkaround } from '@pwndao/api-sdk'
import type { AddressString, BaseAsset, ERC20TokenLike, Token } from '@pwndao/sdk-core'
import type { ProposalType, ProposalWithSignature, Strategy as StrategyType } from '@pwndao/v1-core'
import type { ViteSSGContext } from 'vite-ssg'

export type Strategy = StrategyType

export type UserModule = (ctx: ViteSSGContext) => void

export type StrategyStats = ThesisSchemaWorkaround

export interface TableColumn {
  field: keyof TableItem
  header: string
  sortable: boolean
  special?: 'asset' | 'loans'
}

export interface TableItem {
  logo?: string
  strategy?: string
  id?: string
  value?: string
  maturity?: string
  soft?: {
    logo: string
    asset: string
    amount: string
    value: string
  }
  asset?: string | [string, string] | {
    amount: string
    asset: string
    value: string
  }
  verified?: boolean
  eye?: boolean
  desc?: string
  credit?: {
    logo: string
    asset: string
    amount: string
    value: string
  }
  ltv?: string
  apr?: string
  duration?: string
  expiration?: string
  supplied?: [string, string]
  utilized?: string | [string, string] | {
    logo: string
    amount: string
    asset: string
    value: string
  }
  collateral?: { logo: string, link: string }[]
  curator?: {
    logo: string
    title: string
    link: string
  }
  available?: [string, string]
  totalUtilized?: string
  expires?: string
  link: string
  action?: {
    type: string
    title: string
    link: string
  }
  status?: {
    type: string
    title: string
  }
}

export type Loan = ProposalAndLoanListSchemaWorkaround

export type LoanDetail = LoanDetailSchemaWorkaround

export type Asset = BaseAsset | Token | ERC20TokenLike

export type UserAsset = ERC20AssetSchemaWithBalance

export type Proposal = ProposalAndLoanListSchemaWorkaround

export interface AssetPrice {
  chainId: string
  address: string
  best_price: AssetPriceAndTaskStatusSchemaBestPrice
}

export interface Toast {
  title?: string
  name?: string
  token?: string
  date?: string
  action?: 'borrow' | 'supply'
  world?: string
  text?: string
  type?: 'verify' | 'approve' | 'error' | 'warning' | 'info'
}

export interface WalletAuthInput {
  nonce: string
  expirationTime?: Date
  statement?: string
  requestId?: string
  notBefore?: Date
}

export interface BorrowStep {
  borrow: {
    amount: number
    asset: Asset
  }
  lock: {
    amount: number
    asset: Asset
  }
}

export interface SupplyStep {
  amount: number
  asset: Asset
}

export interface AcceptProposal {
  proposal: ProposalWithSignature
  acceptor: AddressString
  proposalType: ProposalType
  creditAsset: ERC20TokenLike
}
