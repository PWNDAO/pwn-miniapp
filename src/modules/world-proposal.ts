import type { IProposalContract, IServerAPI, ProposalWithSignature, V1_5WorldStableProductProposalStruct } from '@pwndao/v1-core'
import type { Hex } from 'viem'
import { BaseProposalContract, getProposalAddressByType, pwnWorldStableProductAbi, readPwnWorldStableProductEncodeProposalData, readPwnWorldStableProductGetCollateralAmount, readPwnWorldStableProductHashProposalTypedData, WorldStableProductProposal } from '@pwndao/v1-core'
import { signTypedData } from '@wagmi/core'
import { MiniKit } from '@worldcoin/minikit-js'

export interface IStableProductContract
  extends IProposalContract<WorldStableProductProposal> {
  getCollateralAmount: (proposal: WorldStableProductProposal) => Promise<bigint>
}

export type ProposalWithSignatureAndWorldProof = ProposalWithSignature & {
  loanToValue: bigint
  root: bigint
  nullifierHash: bigint
  proof: readonly [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint]
}

export class WorldStableProductContract
  extends BaseProposalContract<WorldStableProductProposal>
  implements IStableProductContract {
  async encodeProposalData(
    proposal: ProposalWithSignatureAndWorldProof,
    creditAmount: bigint,
  ) {
    const data = await readPwnWorldStableProductEncodeProposalData(
      this.config,
      {
        address: getProposalAddressByType(proposal.type, proposal.chainId),
        chainId: proposal.chainId,
        args: [
          proposal.createProposalStruct() as V1_5WorldStableProductProposalStruct,
          {
            creditAmount,
            loanToValue: proposal.loanToValue,
            root: proposal.root,
            nullifierHash: proposal.nullifierHash,
            proof: proposal.proof,
          },
        ],
      },
    )
    return data
  }

  async getProposalHash(proposal: WorldStableProductProposal): Promise<Hex> {
    const encodedProposal = await this.encodeProposalData(proposal as ProposalWithSignatureAndWorldProof, 0n)
    return readPwnWorldStableProductHashProposalTypedData(this.config, {
      address: getProposalAddressByType(proposal.type, proposal.chainId),
      chainId: proposal.chainId,
      args: [encodedProposal],
    })
  }

  async signProposal(
    proposal: WorldStableProductProposal,
  ): Promise<ProposalWithSignature> {
    const hash = await this.getProposalHash(proposal)

    const { finalPayload } = await MiniKit.commandsAsync.signTypedData({
      types: WorldStableProductProposal.ERC712_TYPES,
      primaryType: 'Proposal',
      message: proposal.createEIP721ProposalStruct(),
      domain: {
        name: 'PWNWorldStableProduct',
        version: '1.5',
        chainId: proposal.chainId,
        verifyingContract: getProposalAddressByType(proposal.type, proposal.chainId),
      },
    })

    if (finalPayload.status !== 'success') {
      throw new Error('Failed to sign proposal')
    }

    return Object.assign(proposal, {
      signature: finalPayload.signature,
      hash,
      isOnChain: false,
    }) as ProposalWithSignature
  }

  async signProposalWithWagmi(
    proposal: WorldStableProductProposal,
  ): Promise<ProposalWithSignature> {
    const hash = await this.getProposalHash(proposal)

    const signature = await signTypedData(this.config, {
      domain: {
        name: 'PWNWorldStableProduct',
        version: '1.5',
        chainId: 480,
        verifyingContract: getProposalAddressByType(proposal.type, proposal.chainId),
      },
      types: WorldStableProductProposal.ERC712_TYPES,
      primaryType: 'Proposal',
      message: proposal.createEIP721ProposalStruct(),
    })

    return Object.assign(proposal, {
      signature,
      hash,
      isOnChain: false,
      proposalContract: getProposalAddressByType(proposal.type, proposal.chainId),
    }) as ProposalWithSignature
  }

  async createProposal(
    proposal: WorldStableProductProposal,
    deps: {
      persistProposal: IServerAPI['post']['persistProposal']
    },
  ): Promise<ProposalWithSignature> {
    const signedProposal = await this.signProposal(proposal)
    await deps.persistProposal(signedProposal)
    return signedProposal
  }

  async createOnChainProposal(_: WorldStableProductProposal): Promise<ProposalWithSignature> {
    throw new Error('Not implemented')
  }

  getReadCollateralAmount(proposal: WorldStableProductProposal) {
    return {
      abi: pwnWorldStableProductAbi,
      functionName: 'getCollateralAmount',
      address: getProposalAddressByType(proposal.type, proposal.chainId),
      chainId: proposal.chainId,
      args: [proposal.creditAddress, proposal.availableCreditLimit, proposal.collateralAddress, proposal.feedIntermediaryDenominations, proposal.feedInvertFlags, proposal.loanToValue],
    }
  }

  async getCollateralAmount(proposal: WorldStableProductProposal): Promise<bigint> {
    return readPwnWorldStableProductGetCollateralAmount(this.config, {
      address: getProposalAddressByType(proposal.type, proposal.chainId),
      chainId: proposal.chainId,
      args: [proposal.creditAddress, proposal.availableCreditLimit, proposal.collateralAddress, proposal.feedIntermediaryDenominations, proposal.feedInvertFlags, proposal.loanToValue],
    })
  }
}
