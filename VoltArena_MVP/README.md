# VoltArena MVP

This zip contains:
- `contracts/`: Solidity (Escrow + Merkle Distributor + TestToken) with Hardhat deploy.
- `web/`: Next.js app (mobile-first, dark neon) for rooms, detail, admin, profile.
- Seed scripts and Supabase schema.

## Quick Ship

1) **Contracts**
   ```bash
   cd contracts && cp .env.example .env
   # fill PRIVATE_KEY, RPC_HTTP_URL (Arbitrum Sepolia or BSC Testnet), TREASURY_ADDRESS, SAFE_MULTISIG
   npm i && npm run build && npm run deploy
   node scripts/export-abi.js
   ```
   Save the printed addresses, then copy them into `web/.env`.

2) **Web**
   ```bash
   cd ../web && cp .env.example .env
   # fill SUPABASE creds, RPC, CHAIN_ID, and contracts from step 1
   npm i
   npm run seed
   npm run dev
   ```

3) **Vercel + Supabase**
   - Create Supabase bucket `proofs` (public).
   - Deploy web on Vercel with env vars from `.env`.
   - Add admin wallet = `SAFE_MULTISIG` in envs (matches contracts).

## Acceptance checklist

- Escrow settle shows 3% rake → treasury on explorer.
- BTC swap widget can route to the escrow contract as destination; you’ll see USDT arrive at the contract (explorer visible).
- Proof upload displays in Admin; settle finalizes on-chain.
- Rakeback Merkle claim works via the Distributor contract.
- Mobile UI tested on phone for stake/join/claim.
