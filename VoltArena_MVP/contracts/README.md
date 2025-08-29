# VoltArena Contracts

- `VoltArenaEscrow`: Non-custodial escrow for head-to-head rooms with 3% rake to treasury.
- `VoltMerkleDistributor`: Weekly rakeback distributor via Merkle proofs.
- `TestToken`: Simple ERC20 for testnets (USDT/USDC stand-ins).

## Quickstart (Arbitrum Sepolia or BSC Testnet)

```bash
cd contracts
cp .env.example .env
# fill PRIVATE_KEY, RPC_HTTP_URL, TREASURY_ADDRESS, SAFE_MULTISIG
npm i
npm run build
npm run deploy
# ABIs
node scripts/export-abi.js
```

Output will print the contract addresses & ABIs in `abi/` for the web app.

### Set rake % or treasury
```solidity
setRakeBps(uint256 bps); // e.g., 300 = 3%
setTreasury(address);
setAdmin(address); // Safe multisig (2/3)
setSupportedToken(token, true);
```
