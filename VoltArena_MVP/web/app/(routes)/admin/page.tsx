'use client';
import Nav from '../../components/Nav';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ABIS, ESCROW_ADDRESS } from '../../lib/contracts';
import { supabase } from '../../lib/supabase';
import { useEffect, useState } from 'react';

export default function Admin() {
  const { address } = useAccount();
  const [rooms, setRooms] = useState<any[]>([]);
  const [proofsByRoom, setProofsByRoom] = useState<Record<number, any[]>>({});
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });

  const isAdmin = (process.env.NEXT_PUBLIC_SAFE_MULTISIG || '').toLowerCase() === (address||'').toLowerCase();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('rooms').select('*').order('created_at', { ascending: false }).limit(50);
      setRooms(data || []);
    })();
  }, [isSuccess]);

  async function loadProofs(roomId:number){
    const { data } = await supabase.from('proofs').select('*').eq('room_id', roomId).order('created_at',{ascending:false});
    setProofsByRoom(prev => ({...prev, [roomId]: data||[]}));
  }

  function settle(id:number, winner: `0x${string}`) {
    writeContract({ address: ESCROW_ADDRESS, abi: ABIS.Escrow, functionName: 'settle', args: [BigInt(id), winner] });
  }
  function split(id:number) {
    writeContract({ address: ESCROW_ADDRESS, abi: ABIS.Escrow, functionName: 'split', args: [BigInt(id)] });
  }

  return (
    <main>
      <Nav />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {!isAdmin && <div className="text-red-400">Connect the admin wallet to proceed.</div>}
        {isAdmin && (
          <div className="space-y-3">
            {rooms.map(r => (
              <div key={r.id} className="card space-y-2">
                <div className="font-semibold">{r.game} • {r.format} • #{r.id}</div>
                <div className="text-white/70 text-sm">Stake: {r.stake} {r.token_symbol} | Status: {r.status}</div>
                <div className="grid gap-1 text-xs text-white/60">
                  <div>Creator: {r.creator_address}</div>
                  <div>Joiner: {r.joiner_address}</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn" onClick={()=>loadProofs(r.id)}>View Proofs</button>
                  <button className="btn" onClick={()=>split(r.id)}>Split</button>
                  {r.creator_address && <button className="btn-primary" onClick={()=>settle(r.id, r.creator_address)}>Settle → A</button>}
                  {r.joiner_address && <button className="btn-primary" onClick={()=>settle(r.id, r.joiner_address)}>Settle → B</button>}
                </div>
                {(isPending || isLoading) && <div className="text-white/70 text-sm">Submitting...</div>}
                {Array.isArray(proofsByRoom[r.id]) && proofsByRoom[r.id].length>0 && (
                  <div className="bg-white/5 rounded-xl p-2 text-xs">
                    <div className="font-semibold mb-1">Proofs</div>
                    {proofsByRoom[r.id].map(p => (
                      <div key={p.id} className="flex justify-between">
                        <span>{p.type} • {p.uri}</span>
                        <span className="text-white/50">{new Date(p.created_at).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
