'use client';
import React from 'react';
import { WagmiConfig, createConfig, http } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, getDefaultConfig, darkTheme } from '@rainbow-me/rainbowkit';
import { arbitrum, arbitrumSepolia, bsc, bscTestnet } from 'wagmi/chains';

const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || '421614');
const chain = [arbitrum, arbitrumSepolia, bsc, bscTestnet].find(c => c.id === CHAIN_ID) || arbitrumSepolia;

const config = getDefaultConfig({
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'VoltArena',
  projectId: 'volt-quickstart', // ok for dev with WalletConnect default
  chains: [chain],
  transports: { [chain.id]: http(process.env.NEXT_PUBLIC_RPC_HTTP_URL) }
});

const qc = new QueryClient();

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiConfig config={config as unknown as ReturnType<typeof createConfig>}>
      <QueryClientProvider client={qc}>
        <RainbowKitProvider theme={darkTheme()}>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiConfig>
  );
}
