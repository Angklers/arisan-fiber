# Fiber hackathon — verified facts & build plan (13 Dec 2026)

## Correction to earlier brief
Platform is **CKBoost, not DoraHacks**. Official announcement:
https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371
Campaign: https://ckboost.netlify.app/campaign/0x279c0e333974713deec12ddb210bb787ae07ae54b884cbc141d26fe9f03ca450
Registration required for submission; CKBoost quests need CKB testnet
tokens from Nervos Pudge faucet (https://faucet.nervos.org).

## Verified rules (official announcement, 26 Nov 2026)
- Hackathon 4–18 Dec 2026; submissions close **Fri 18 Dec 23:59 UTC =
  Sat 19 Dec 06:59 WIB**. No extensions.
- Pool $20,000: 1st $6,500 / 2nd $4,000 / 3rd $3,000 / 4th $2,000 /
  5th $1,000 / five commendations $500 / Best Team $1,000 (= 11 slots).
- Individuals or teams; teams encouraged; Best Team + post-hackathon
  support need a team (solo still prize-eligible for main prizes).
- Only NEW projects; user-facing product required, infra-only ineligible.
- Deliverables: summary; audience/market/PMF/acquisition; team;
  hosted interface; video demo; technical breakdown incl. Fiber usage;
  roadmap/GTM; AI allowance claim if applicable (up to $20).
- Code need not be open source but must be available to judges.
  Functional demo required; disclose mocked/simulated parts.
- No shared public LSP: run Fiber service locally or public server;
  hosted UI + video showing Fiber functionality is sufficient.
- >100 confirmed participants (8 Dec ecosystem update).
- Judging: functional completeness, UX, Fiber/CKB relevance, technical
  soundness, user-friendliness, market viability, documentation,
  practical usefulness, further-development potential.

## Tooling (verified 13 Dec)
- Fiber v0.10.1 stable (docs fiber.world). Native fnn binary installer /
  Docker nervos/fiber:0.10.1; RPC 127.0.0.1:8227, fnn-cli.
- Browser: @nervosnetwork/fiber-js@0.10.1 + @fiber-pay/sdk@0.3.1
  (community SDK; declares fiber-js ~0.9.0, docs show npm override to
  pin 0.10.1 — integration risk, test early). Needs cross-origin
  isolation (COOP same-origin + COEP require-corp) for SharedArrayBuffer;
  WASM payload ~45.5MB raw / 13.4MB gzip.
- Public testnet relay "bottle": WSS
  /dns4/bottle.fiber.channel/tcp/443/wss/p2p/QmXen3eUHhywmutEzydCsW4hXBoeVmdET2FJvMX69XJ1Eo
  pubkey 02b6d4e3ab86a2ca2fad6fae0ecb2e1e559e0b911939872a90abdda6d20302be71.
  Channel: 500 CKB locked (100 reserve + 400 spendable = bottle
  auto-accept min); bottle adds 250 CKB inbound. Faucet funds it, zero capital.
- VM: Node 24, no Docker found, RAM tight (~0.4GiB available at check) —
  prefer prebuilt fnn binary + Vite; avoid source builds.

## Product design (honest scope)
Arisan circle, direct member→winner Fiber payments each round (no
custody). Browser WASM node per member, channel to bottle, invoice/
keysend per contribution, payment-hash ledger, missed-payment skip.
Demo: 3 browser profiles, 10 CKB/round, 3 rounds incl. one miss.
Fallback if WASM integration stalls by Tue 15 Dec: native fnn nodes
locally + RPC-driven UI; hosted UI shows ledger, video proves payments.

## Schedule
- Sun 13 Dec: register CKBoost (parent/browser), scaffold (done: engine+tests)
- Mon 14 Dec: browser node connect + channel open proof (go/no-go WASM)
- Tue 15 Dec: round payment flow end-to-end on testnet
- Wed 16 Dec: UI polish, hosted deploy (Vercel COOP/COEP), ledger view
- Thu 17 Dec: video, submission text (audience/PMF/GTM), repo for judges
- Thu 18 Dec evening WIB: submit on CKBoost (~12h buffer)
