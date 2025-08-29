# VoltArena (Web)

Mobile-first Next.js app for zero-custody esports wagering (LoL, Valorant, FIFA/EA FC, Free Fire).

## One-time setup

1) Create a Supabase project and a bucket named `proofs` (public).
2) Run the SQL in `scripts/schema.sql` inside Supabase SQL Editor.
3) `cp .env.example .env` and fill all values.
4) `npm i`
5) `npm run seed` (populates demo rooms)

## Run locally

```bash
npm run dev
```

## Deploy (Vercel)

- Push this folder to a Git repo (or top-level mono repo).
- Import into Vercel, set all envs from `.env.example`.
- Link your Supabase project envs.

## BTC swap (non-custodial)

The embedded LI.FI widget is set to route BTC -> USDT/USDC on the chosen L2. For acceptance, you can set `toAddress` to the escrow contract to see the USDT arrive at the contract (visible on the explorer). For production, prefer routing to the player's wallet and then calling the escrow join function for proper attribution.

## 7-minute manual test

**Prereqs:** Two wallets on your chosen chain with test USDT. Admin wallet = SAFE multisig address (or EOA during testing).

1. Connect wallet A → open the Rooms page → create a Valorant 5v5 room ($25) by inserting a row in Supabase (or extend UI).
2. Connect wallet B → open that room → click **Join & Stake On-Chain** → confirm. Verify both funding tx on the explorer.
3. Upload a screenshot in the Room. Click "Raise dispute" (stubbed UI action; admin uses on-chain settle).
4. Go to **Admin** (connect admin wallet) → click **Settle → A**. Verify on-chain: winner receives pot minus 3% rake to treasury.
5. BTC path: open landing page and use the swap widget; send a tiny BTC test tx → verify in the explorer that USDT lands at the escrow contract `toAddress`.
6. Rakeback: run the rakeback generator script to produce a stub root:
   ```bash
   npm run generate:merkle > rk.json
   ```
   Copy `root` and `weekId` to the contracts: call `setRoot(weekId, USDT, root)` on the Distributor (owner). Use the **Profile** page to claim with the proof from the JSON (stubbed proof for demo).

## Notes
- Valorant disputes: uploader shows OBS-only if `room.game = 'Valorant'` **and** status is Disputed.
- Admin-only settlement enforced by on-chain `admin` address (the SAFE multisig).
