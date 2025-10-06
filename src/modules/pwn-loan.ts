import type { Hex, SupportedChain } from '@pwndao/sdk-core'
import type { ILenderSpec, ILoanContract } from '@pwndao/v1-core'
import type { Config } from '@wagmi/core'
import type { Address } from 'viem'
import type { ProposalWithSignatureAndWorldProof } from './world-proposal'
import { CHAIN_TO_ADDRESSES_MAP, isChainSupported, ZERO_ADDRESS } from '@pwndao/sdk-core'
import { getProposalAddressByType, pwnLoanAbi, readPwnLoanGetLenderSpecHash } from '@pwndao/v1-core'
import { MiniKit } from '@worldcoin/minikit-js'
import invariant from 'ts-invariant'
import { WorldStableProductContract } from './world-proposal'

export class LoanContract implements ILoanContract {
  constructor(private readonly config: Config) { }

  async getLenderSpecHash(
    params: ILenderSpec,
    chainId: SupportedChain,
  ): Promise<Hex> {
    invariant(isChainSupported(chainId), 'Chain not supported')

    const data = await readPwnLoanGetLenderSpecHash(this.config, {
      address: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
      chainId,
      args: [
        {
          createHook: ZERO_ADDRESS,
          createHookData: '0x',
          repaymentHook: ZERO_ADDRESS,
          repaymentHookData: '0x',
        },
      ],
    })
    return data as Hex
  }

  async create(proposal: ProposalWithSignatureAndWorldProof, creditAmount: bigint, creditAddress: Address): Promise<void> {
    invariant(isChainSupported(proposal.chainId), 'Chain not supported')

    const proposalSpec = {
      proposer: proposal.proposer,
      product: getProposalAddressByType(proposal.type, proposal.chainId),
      proposalData: new WorldStableProductContract(this.config).encodeProposalData(proposal, creditAmount),
      proposalInclusionProof: '0x',
      signature: proposal.signature,
    }

    // MiniApp doesn't utilise hooks
    const lenderSpec = {
      createHook: ZERO_ADDRESS,
      createHookData: '0x',
      repaymentHook: ZERO_ADDRESS,
      repaymentHookData: '0x',
    }
    const borrowerSpec = {
      createHook: ZERO_ADDRESS,
      createHookData: '0x',
    }

    const { finalPayload } = await MiniKit.commandsAsync.sendTransaction({
      transaction: [
        {
          address: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
          abi: pwnLoanAbi,
          functionName: 'create',
          args: [proposalSpec, lenderSpec, borrowerSpec, {
            permit: {
              permitted: {
                token: creditAddress,
                amount: creditAmount.toString(),
              },
              nonce: Date.now().toString(),
              deadline: Math.floor((Date.now() + 30 * 60 * 1000) / 1000).toString(),
            },
            signature: 'PERMIT2_SIGNATURE_PLACEHOLDER_0',
          }, '0x'],
        },
      ],
      permit2: [
        {
          permitted: {
            token: creditAddress,
            amount: creditAmount.toString(),
          },
          spender: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
          nonce: Date.now().toString(),
          deadline: Math.floor((Date.now() + 30 * 60 * 1000) / 1000).toString(),
        },
      ],
    })

    if (finalPayload.status === 'error') {
      throw new Error('Error sending transaction')
    }
  }

  async repay(loanId: bigint, repaymentAmount: bigint, tokenToRepay: Address, chainId: SupportedChain): Promise<void> {
    invariant(isChainSupported(chainId), 'Chain not supported')
    invariant(loanId > 0n, 'Loan ID must be greater than zero')

    const { finalPayload } = await MiniKit.commandsAsync.sendTransaction({
      transaction: [
        {
          address: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
          abi: pwnLoanAbi,
          functionName: 'repay',
          args: [loanId, repaymentAmount, {
            permit: {
              permitted: {
                token: tokenToRepay,
                amount: repaymentAmount.toString(),
              },
              nonce: Date.now().toString(),
              deadline: Math.floor((Date.now() + 30 * 60 * 1000) / 1000).toString(),
            },
            signature: 'PERMIT2_SIGNATURE_PLACEHOLDER_0',
          }],
        },
      ],
      permit2: [
        {
          permitted: {
            token: tokenToRepay,
            amount: repaymentAmount.toString(),
          },
          spender: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
          nonce: Date.now().toString(),
          deadline: Math.floor((Date.now() + 30 * 60 * 1000) / 1000).toString(),
        },
      ],
    })

    if (finalPayload.status === 'error') {
      throw new Error('Error sending transaction')
    }
  }

  async claim(loanId: bigint, chainId: SupportedChain): Promise<void> {
    invariant(isChainSupported(chainId), 'Chain not supported')
    invariant(loanId > 0n, 'Loan ID must be greater than zero')

    const { finalPayload } = await MiniKit.commandsAsync.sendTransaction({
      transaction: [
        {
          address: CHAIN_TO_ADDRESSES_MAP[480].pwnLoan,
          abi: pwnLoanAbi,
          functionName: 'claimRepayment',
          args: [loanId],
        },
      ],
    })

    if (finalPayload.status === 'error') {
      throw new Error('Error sending transaction')
    }
  }
}
