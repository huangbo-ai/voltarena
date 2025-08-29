require('dotenv').config();
require('@nomicfoundation/hardhat-toolbox');

const { RPC_HTTP_URL, PRIVATE_KEY, ETHERSCAN_API_KEY, BSCSCAN_API_KEY, ARBISCAN_API_KEY } = process.env;

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 }
    }
  },
  networks: {
    custom: {
      url: RPC_HTTP_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    arbitrum: {
      url: RPC_HTTP_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    bsc: {
      url: RPC_HTTP_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    "arbitrum-sepolia": {
      url: RPC_HTTP_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    "bsc-testnet": {
      url: RPC_HTTP_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
  },
  etherscan: {
    apiKey: {
      mainnet: ETHERSCAN_API_KEY || "",
      arbitrumOne: ARBISCAN_API_KEY || "",
      bsc: BSCSCAN_API_KEY || "",
      arbitrumSepolia: ARBISCAN_API_KEY || "",
      bscTestnet: BSCSCAN_API_KEY || ""
    }
  }
};
