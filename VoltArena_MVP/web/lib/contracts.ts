import Escrow from '../abis/Escrow.json';
import Distributor from '../abis/MerkleDistributor.json';

export const ESCROW_ADDRESS = process.env.NEXT_PUBLIC_ESCROW_CONTRACT as `0x${string}`;
export const DISTRIBUTOR_ADDRESS = process.env.NEXT_PUBLIC_DISTRIBUTOR_CONTRACT as `0x${string}`;

export const ABIS = {
  Escrow,
  Distributor
};

export const SUPPORTED_TOKENS: Record<string, `0x${string}`> = {
  USDT: process.env.NEXT_PUBLIC_USDT_ADDRESS as `0x${string}`,
  USDC: process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`
};
