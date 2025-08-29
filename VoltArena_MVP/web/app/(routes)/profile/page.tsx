'use client';
import Nav from '../../components/Nav';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ABIS, DISTRIBUTOR_ADDRESS } from '../../lib/contracts';
import { useState } from 'react';

export default function Profile() {
  const { address } = useAccount();
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });
  const [form, setForm] = useState({ weekId: '', index: '', amount: '', token: '', proof: '' });

  function onClaim() {
    const weekId = BigInt(form.weekId);
    const index = BigInt(form.index);
    const amount = BigInt(form.amount);
    const account = address as `0x${string}`;
    const proof: `0x${string}`[] = form.proof.split(',').map(s => s.trim() as `0x${string}`);
    writeContract({
      address: DISTRIBUTOR_ADDRESS,
      abi: ABIS.Distributor,
      functionName: 'claim',
      args: [weekId, index, account, amount, proof]
    });
  }

  return (
    <main>
      <Nav />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <div className="card space-y-2">
          <div className="font-semibold text-lg">Profile</div>
          <div className="text-sm text-white/70">Address: {address}</div>
          <div className="grid gap-2">
            <div className="font-semibold">Rakeback Claim</div>
            <input className="card" placeholder="Week ID" value={form.weekId} onChange={e=>setForm({...form, weekId:e.target.value})} />
            <input className="card" placeholder="Index" value={form.index} onChange={e=>setForm({...form, index:e.target.value})} />
            <input className="card" placeholder="Amount (wei)" value={form.amount} onChange={e=>setForm({...form, amount:e.target.value})} />
            <input className="card" placeholder="Proof (comma-separated hex)" value={form.proof} onChange={e=>setForm({...form, proof:e.target.value})} />
            <button className="btn-primary" onClick={onClaim}>{isPending||isLoading?'Claiming...':'Claim'}</button>
            {isSuccess && <div className="text-green-400 text-sm">Claim submitted.</div>}
          </div>
        </div>
      </div>
    </main>
  );
}
