'use client';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';

const Widget = dynamic(async () => (await import('@lifi/widget')).Widget, { ssr: false });

export default function SwapBTC() {
  // This is a minimal embed; configure keys in env for production.
  const toAddress = process.env.NEXT_PUBLIC_ESCROW_CONTRACT;
  return (
    <div className="card">
      <div className="font-semibold mb-2">BTC → USDT/USDC (non-custodial)</div>
      <Widget
        integrator="VoltArena"
        config={{
          fromChain: 'BTC',
          toChain: Number(process.env.NEXT_PUBLIC_CHAIN_ID),
          toAddress,
          toToken: process.env.NEXT_PUBLIC_USDT_ADDRESS,
          fee: { integrator: Number(process.env.NEXT_PUBLIC_CONVERSION_FEE_BPS||'100') / 10000 }
        }}
      />
      <div className="text-xs text-white/50 mt-2">Rate + conversion fee shown above before confirm.</div>
    </div>
  );
}
