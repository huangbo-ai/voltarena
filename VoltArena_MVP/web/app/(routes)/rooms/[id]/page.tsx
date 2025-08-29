'use client';
import Nav from '../../../components/Nav';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ABIS, ESCROW_ADDRESS, SUPPORTED_TOKENS } from '../../../lib/contracts';

export default function RoomDetail() {
  const params = useParams();
  const id = Number(params?.id);
  const [room, setRoom] = useState<any>(null);
  const [proofs, setProofs] = useState<any[]>([]);
  const { address } = useAccount();
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { isLoading: txLoading, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('rooms').select('*').eq('id', id).single();
      setRoom(data);
      const { data: pr } = await supabase.from('proofs').select('*').eq('room_id', id).order('created_at', { ascending: false });
      setProofs(pr || []);
    })();
  }, [id, isSuccess]);

  if (!room) return <main><Nav /><div className="max-w-3xl mx-auto px-4 py-6">Loading...</div></main>;

  const isCreator = address && room.creator_address?.toLowerCase() === address.toLowerCase();
  const isJoiner = address && room.joiner_address?.toLowerCase() === address.toLowerCase();

  function onStakeJoin() {
    const token = SUPPORTED_TOKENS[room.token_symbol];
    const args:any = [room.id];
    const value = room.token_symbol === 'ETH' ? BigInt(room.stake_wei) : undefined;
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ABIS.Escrow,
      functionName: 'joinRoom',
      args,
      value
    });
  }

  async function uploadProof(e:any) {
    const file = e.target.files?.[0];
    if (!file) return;
    const { data: stored, error } = await supabase.storage.from('proofs').upload(`room_${id}/${Date.now()}_${file.name}`, file);
    if (!error) {
      await supabase.from('proofs').insert({
        room_id: id,
        uploader_address: address,
        uri: stored.path,
        type: 'screenshot'
      });
    }
  }

  return (
    <main>
      <Nav />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <div className="card space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-lg">{room.game} • {room.format}</div>
            <div className="pill">{room.status}</div>
          </div>
          <div className="text-white/70 text-sm">Stake: {room.stake} {room.token_symbol}</div>
          <div className="flex gap-2">
            {room.status==='Open' && !isCreator && <button className="btn-primary" onClick={onStakeJoin}>
              {isPending || txLoading ? 'Joining...' : 'Join & Stake On-Chain'}
            </button>}
          </div>
        </div>

        <div className="card space-y-2">
          <div className="font-semibold">Proofs</div>
          <input type="file" onChange={uploadProof} />
          <div className="grid gap-2">
            {proofs.map(p => (
              <div key={p.id} className="text-sm text-white/70 flex justify-between">
                <span>{p.type} • {p.uri}</span>
                <span className="text-white/50">{new Date(p.created_at).toLocaleString()}</span>
              </div>
            ))}
            {proofs.length===0 && <div className="text-white/50 text-sm">No proofs yet.</div>}
          </div>
        </div>
      </div>
    </main>
  );
}
