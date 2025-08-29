const { createHash } = require('crypto');

// Minimal offline script: outputs a sample single-epoch Merkle root for 2 users.
// In production, replace with merkletreejs and real rakeback data.
function keccak256(dataHex) {
  // placeholder using sha256 for demo; replace with keccak256 lib in production
  return '0x' + createHash('sha256').update(Buffer.from(dataHex.replace(/^0x/,''), 'hex')).digest('hex');
}

function leaf(index, account, amount) {
  const enc = Buffer.concat([
    Buffer.from(index.toString().padStart(64, '0'), 'hex'),
    Buffer.from(account.replace(/^0x/,''), 'hex'),
    Buffer.from(amount.toString(16).padStart(64, '0'), 'hex'),
  ]);
  return keccak256('0x' + enc.toString('hex'));
}

function main() {
  const weekId = Math.floor(Date.now() / (1000*60*60*24*7)); // rough week id
  const entries = [
    { index: 0, account: '0x0000000000000000000000000000000000000001', amount: 100000000000000000n },
    { index: 1, account: '0x0000000000000000000000000000000000000002', amount: 200000000000000000n },
  ];
  // naive "root" (NOT a real merkle). This is a stub to wire the UI.
  const root = keccak256(entries.map(e => leaf(e.index, e.account, e.amount)).join(''));
  console.log(JSON.stringify({ weekId, token: process.env.NEXT_PUBLIC_USDT_ADDRESS, root, entries }, null, 2));
}
main();
