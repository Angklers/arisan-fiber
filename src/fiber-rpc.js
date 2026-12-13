// Minimal Fiber JSON-RPC client (native fnn or WASM invokeCommand shape).
export class FiberRpc {
  constructor(url) { this.url = url; this.id = 0; }
  async call(method, params = [{}]) {
    const r = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++this.id, method, params }),
    });
    const j = await r.json();
    if (j.error) throw new Error(`${method}: ${JSON.stringify(j.error)}`);
    return j.result;
  }
  nodeInfo() { return this.call("node_info", []); }
  listPeers() { return this.call("list_peers", []); }
  connectPeer(address, pubkey) { return this.call("connect_peer", [{ address, pubkey }]); }
  listChannels() { return this.call("list_channels", [{}]); }
  openChannel(pubkey, fundingShannons) {
    return this.call("open_channel", [{
      pubkey, funding_amount: "0x" + fundingShannons.toString(16), public: true,
    }]);
  }
  newInvoice(amountShannons, description) {
    return this.call("new_invoice", [{
      amount: "0x" + amountShannons.toString(16), currency: "Fibt",
      description, expiry: "0xe10",
    }]);
  }
  sendPayment(invoice) { return this.call("send_payment", [{ invoice }]); }
  getPayment(paymentHash) { return this.call("get_payment", [{ payment_hash: paymentHash }]); }
}

export async function waitChannelReady(rpc, peerPubkey, timeoutMs = 180000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const { channels } = await rpc.listChannels();
    const ch = channels.find((c) => c.pubkey === peerPubkey &&
      c.state.state_name === "ChannelReady");
    if (ch) return ch;
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("channel not ready in time");
}

export async function payInvoice(payer, invoiceAddress, timeoutMs = 60000) {
  const sent = await payer.sendPayment(invoiceAddress);
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const p = await payer.getPayment(sent.payment_hash);
    if (p.status === "Success") return p;
    if (p.status === "Failed") throw new Error(`payment failed: ${p.failed_error}`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("payment timeout");
}
