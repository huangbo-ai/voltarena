import Link from 'next/link';

export default function Page() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <header className="flex items-center gap-3">
        <img src="/logo.svg" alt="logo" className="h-8" />
        <div className="text-white/70">Zero-custody esports wagering</div>
      </header>
      <section className="card space-y-3">
        <h1 className="text-3xl font-bold">Play. Prove. Get Paid.</h1>
        <p className="text-white/70">Open or join rooms for LoL, Valorant, FIFA/EA FC, and Free Fire. Stakes and payouts happen on-chain.</p>
        <div className="flex gap-3">
          <Link className="btn-primary" href="/(routes)/rooms">Browse Rooms</Link>
          <Link className="btn" href="/(routes)/admin">Admin</Link>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3">
        {[
          {t:'Zero-custody escrow', d:'Funds lock in a smart contract. 3% rake → treasury.'},
          {t:'BTC supported', d:'Swap BTC → USDT/USDC via non-custodial widget.'},
          {t:'Proof & disputes', d:'Upload screenshots; Valorant OBS if disputed.'},
          {t:'Rakeback + Referrals', d:'Weekly Merkle claim. 1% lifetime refs.'},
        ].map((x,i)=>(
          <div key={i} className="card">
            <div className="font-semibold">{x.t}</div>
            <div className="text-white/70 text-sm">{x.d}</div>
          </div>
        ))}
      </section>
    </main>
  );
}
