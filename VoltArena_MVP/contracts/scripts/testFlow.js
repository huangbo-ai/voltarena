const { ethers } = require("hardhat");
require('dotenv').config();

// Usage:
//   ESCROW=<addr> USDT=<addr> node scripts/testFlow.js
//
// .env must include: RPC_HTTP_URL, PRIVATE_KEY, PRIVATE_KEY_2, SAFE_MULTISIG, TREASURY_ADDRESS
//
async function main() {
  const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_HTTP_URL);
  const w1 = new ethers.Wallet(process.env.PRIVATE_KEY, provider); // creator
  const w2 = new ethers.Wallet(process.env.PRIVATE_KEY_2, provider); // joiner

  const ESCROW = process.env.ESCROW || process.env.ESCROW_CONTRACT;
  const USDT = process.env.USDT || process.env.USDT_ADDRESS;
  if (!ESCROW || !USDT) throw new Error('ESCROW and USDT env required');

  const escrowAbi = require('../abi/Escrow.json');
  const escrow1 = new ethers.Contract(ESCROW, escrowAbi, w1);
  const escrow2 = new ethers.Contract(ESCROW, escrowAbi, w2);

  const stake = ethers.utils.parseUnits('50', 18); // 50 USDT (18 decimals for TestToken)
  // Approvals (if using TestToken deployed by our scripts)
  const erc20Abi = ["function approve(address,uint256) external returns (bool)","function mint(address,uint256) external"];
  const t1 = new ethers.Contract(USDT, erc20Abi, w1);
  const t2 = new ethers.Contract(USDT, erc20Abi, w2);

  // Mint some test tokens (owner-only; if you deployed TestToken from w1 this will work)
  try { await (await t1.mint(w1.address, ethers.utils.parseUnits('1000', 18))).wait(); } catch {}
  try { await (await t2.mint(w2.address, ethers.utils.parseUnits('1000', 18))).wait(); } catch {}

  await (await t1.approve(ESCROW, stake)).wait();
  const now = Math.floor(Date.now()/1000);
  const tx = await escrow1.createRoom(2 /* Valorant */, stake, USDT, now + 3600);
  const rc = await tx.wait();
  const evt = rc.events.find(e => e.event === 'RoomCreated');
  const roomId = evt.args.id.toString();
  console.log('Room', roomId, 'created by', w1.address);

  await (await t2.approve(ESCROW, stake)).wait();
  await (await escrow2.joinRoom(roomId)).wait();
  console.log('Joined by', w2.address);

  // Admin settle to creator (simulate admin from w1 for test; in prod use SAFE multisig)
  await (await escrow1.settle(roomId, w1.address)).wait();
  console.log('Settled → creator, 3% rake to treasury.');
}

main().catch(e=>{ console.error(e); process.exit(1); });
