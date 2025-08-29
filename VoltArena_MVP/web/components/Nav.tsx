import Link from 'next/link';
import Wallet from './WalletConnectButton';

export default function Nav() {
  return (
    <nav className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2"><img src="/logo.svg" className="h-6" /><span className="font-semibold">VoltArena</span></Link>
      <div className="flex gap-4 items-center">
        <Link href="/(routes)/rooms">Rooms</Link>
        <Link href="/(routes)/profile">Profile</Link>
        <Link href="/(routes)/admin">Admin</Link>
        <Wallet />
      </div>
    </nav>
  );
}
