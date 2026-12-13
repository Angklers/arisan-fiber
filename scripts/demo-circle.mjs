// Full arisan circle demo on Fiber testnet: 3 native fnn nodes
// (Alice/Bob/Carol), direct channels, 10 CKB/round, Bob misses round 2
// contribution to Carol... see ledger output. Run: node scripts/demo-circle.mjs
import { FiberRpc, waitChannelReady, payInvoice } from "../src/fiber-rpc.js";
import { createCircle, recordPayment, closeRound, circleSummary } from "../src/arisan.js";

const CKB = 100_000_000;
const members = {
  Alice: { rpc: new FiberRpc("http://127.0.0.1:8227"), addr: "/ip4/127.0.0.1/tcp/8228" },
  Bob:   { rpc: new FiberRpc("http://127.0.0.1:8229"), addr: "/ip4/127.0.0.1/tcp/8230" },
  Carol: { rpc: new FiberRpc("http://127.0.0.1:8231"), addr: "/ip4/127.0.0.1/tcp/8232" },
};
for (const m of Object.values(members)) m.pubkey = (await m.rpc.nodeInfo()).pubkey;
console.log("nodes:", Object.entries(members).map(([n, m]) => `${n}=${m.pubkey.slice(0, 10)}…`).join(" "));

// mesh peers
for (const [n, m] of Object.entries(members))
  for (const [n2, m2] of Object.entries(members))
    if (n !== n2) await m.rpc.connectPeer(m2.addr, m2.pubkey).catch(() => {});

// direct channels each payer->winner direction we need (500 CKB funding)
async function ensureChannel(from, to) {
  const { channels } = await members[from].rpc.listChannels();
  const ready = channels.find((c) => c.pubkey === members[to].pubkey &&
    c.state.state_name === "ChannelReady" && !c.is_acceptor);
  if (ready) { console.log(`channel ${from}->${to} already ready`); return; }
  console.log(`opening channel ${from}->${to} (500 CKB)…`);
  for (let i = 0; ; i++) {
    try { await members[from].rpc.openChannel(members[to].pubkey, 500 * CKB); break; }
    catch (e) { if (i > 20) throw e; await new Promise((r) => setTimeout(r, 3000)); }
  }
  const ch = await waitChannelReady(members[from].rpc, members[to].pubkey);
  console.log(`channel ${from}->${to} ready id=${ch.channel_id}`);
}
await ensureChannel("Bob", "Carol");
await ensureChannel("Carol", "Alice");
await ensureChannel("Alice", "Carol");
await ensureChannel("Carol", "Bob");

const circle = createCircle({ members: ["Alice", "Bob", "Carol"], contributionShannons: 10 * CKB });
// Round plan: R1 winner Alice (Bob+Carol pay), R2 winner Bob (Alice+Carol pay),
// R3 winner Carol (Alice pays, Bob misses -> Carol still gets Alice's 10, Bob not ejected)
const plan = [
  { winner: "Alice", payers: ["Bob", "Carol"] },
  { winner: "Bob", payers: ["Alice", "Carol"] },
  { winner: "Carol", payers: ["Alice"] }, // Bob misses
];
for (const { winner, payers } of plan) {
  for (const payer of payers) {
    const inv = await members[winner].rpc.newInvoice(10 * CKB,
      `arisan round ${circle.round}: ${payer} -> ${winner}`);
    const paid = await payInvoice(members[payer].rpc, inv.invoice_address);
    recordPayment(circle, { from: payer, to: winner, paymentHash: paid.payment_hash });
    console.log(`R${circle.round} ${payer} -> ${winner} 10 CKB SUCCESS hash=${paid.payment_hash}`);
  }
  closeRound(circle, winner);
}
console.log(JSON.stringify(circleSummary(circle), null, 2));
console.log("ledger:", circle.payments.map((p) =>
  `R${p.round} ${p.from}->${p.to} ${p.paymentHash}`).join("\n"));
