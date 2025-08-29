'use client';
import Nav from '../../components/Nav';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Rooms() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [tab, setTab] = useState<'Open'|'Active'|'Completed'>('Open');

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('rooms').select('*').order('created_at', { ascending: false }).limit(50);
      setRooms(data || []);
    })();
  }, []);

  const filtered = rooms.filter(r => r.status===tab);

  return (
    <main>
      <Nav />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <div className="flex gap-2">
          {['Open','Active','Completed'].map(s => (
            <button key={s} onClick={()=>setTab(s as any)} className={`pill ${tab===s?'bg-white/10':''}`}>{s}</button>
          ))}
        </div>
        <div className="space-y-3">
          {filtered.map(r => (
            <Link key={r.id} href={`/ (routes)/rooms/${r.id}`.replace(' ', '')} className="card flex items-center justify-between">
              <div className="space-y-1">
                <div className="font-semibold">{r.game} • {r.format}</div>
                <div className="text-white/60 text-sm">Stake: {r.stake} {r.token_symbol}</div>
              </div>
              <div className="text-white/60 text-xs">{r.status}</div>
            </Link>
          ))}
          {filtered.length===0 && <div className="text-white/50">No rooms.</div>}
        </div>
      </div>
    </main>
  );
}
