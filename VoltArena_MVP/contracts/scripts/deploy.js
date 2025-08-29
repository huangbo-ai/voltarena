const hre = require("hardhat");
require('dotenv').config();

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const treasury = process.env.TREASURY_ADDRESS;
  const admin = process.env.SAFE_MULTISIG;
  const rake = parseInt(process.env.RAKE_PCT_BPS || "300", 10);

  if (!treasury || !admin) {
    throw new Error("TREASURY_ADDRESS and SAFE_MULTISIG required");
  }

  // Deploy Escrow
  const Escrow = await hre.ethers.getContractFactory("VoltArenaEscrow");
  const escrow = await Escrow.deploy(treasury, admin, rake);
  await escrow.deployed();
  console.log("Escrow:", escrow.address);

  // Optional: deploy test tokens if USDT/USDC not provided
  let usdt = process.env.USDT_ADDRESS;
  let usdc = process.env.USDC_ADDRESS;
  if (!usdt) {
    const TT = await hre.ethers.getContractFactory("TestToken");
    const usdtC = await TT.deploy("Tether USD (Test)", "USDT");
    await usdtC.deployed();
    usdt = usdtC.address;
    console.log("USDT test token:", usdt);
  }
  if (!usdc) {
    const TT = await hre.ethers.getContractFactory("TestToken");
    const usdcC = await TT.deploy("USD Coin (Test)", "USDC");
    await usdcC.deployed();
    usdc = usdcC.address;
    console.log("USDC test token:", usdc);
  }

  // allow tokens
  await (await escrow.setSupportedToken(usdt, true)).wait();
  await (await escrow.setSupportedToken(usdc, true)).wait();

  // Deploy Merkle Distributor (owner = deployer by default)
  const Dist = await hre.ethers.getContractFactory("VoltMerkleDistributor");
  const dist = await Dist.deploy(deployer.address);
  await dist.deployed();
  console.log("Distributor:", dist.address);

  console.log("\n--- ENV for Web ---");
  console.log("DISTRIBUTOR_CONTRACT=" + dist.address);
  console.log("ESCROW_CONTRACT=" + escrow.address);
  console.log("USDT_ADDRESS=" + usdt);
  console.log("USDC_ADDRESS=" + usdc);
}

main().catch((e) => { console.error(e); process.exit(1); });
