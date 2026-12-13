# Arisan on Fiber — rotating savings, paid peer-to-peer

**Show Me the Use Case: Fiber Network Product Hackathon** (Nervos Community
Catalyst, on CKBoost). Deadline: **18 Dec 2026 23:59 UTC**
(19 Dec 2026 06:59 WIB). New project, built during the hackathon window.
AI tools used for research/development/documentation, as permitted.

## Problem & audience

Arisan (rotating savings and credit association) is how millions of
Indonesian families, office groups, and community circles save together:
every member contributes a fixed amount each round, and the pot rotates
to one member per round until everyone has received. Today it runs on
cash, bank transfers, and a trusted organizer who holds everyone's money
— the single biggest source of disputes and fraud when an organizer
disappears or a member stops paying after receiving early.

## Product

A web app where a circle runs entirely over **Fiber Network** payment
channels on CKB:

- Each member runs a Fiber node **in the browser** (WASM,
  `@nervosnetwork/fiber-js` via `@fiber-pay/sdk/browser`) — no install,
  no server custody.
- Each round, contributing members pay the round winner **directly**
  over Fiber (invoice/keysend routed through the public testnet relay).
  Nobody — not the organizer, not us — ever holds the pot.
- Join order is payout order. A member who misses a payment is skipped
  for payout eligibility until they contribute again; nobody is ejected.
- Every payment hash is recorded in the circle ledger shown in the app,
  so the whole rotation is auditable by every member.

Why Fiber: contributions are small, frequent, and social — exactly the
payments that are too expensive/slow on-chain per round and too
trust-heavy in cash. Channels make each round instant and near-free,
with CKB settlement underneath.

## Status (honest)

- [x] Circle state machine + tests (`src/arisan.js`, `npm test` — 3/3)
- [x] Browser WASM Fiber node starts (fiber-js 0.10.1, headless proof 13 Dec; relay peer connect pending hosted check)
- [x] Round payment flow on testnet (3 native nodes, full 3-round circle, 5 payments Success — PROOF-2026-12-13.md)
- [x] Web UI: create circle, rounds, pay winner, missed-round skip, payment-hash ledger (demo payments labelled DEMO until a funded channel exists); `vercel.json` carries COOP/COEP headers, build verified headless 13 Dec
- [x] Hosted demo: https://arisan-fiber.vercel.app (COOP/COEP verified)
- [x] Demo video: `out/demo.mp4` (85s, captioned; raw: https://raw.githubusercontent.com/Angklers/arisan-fiber/main/out/demo.mp4)
- Testnet only. Keys are throwaway browser-local testnet keys.

## Run

```bash
npm install
npm test        # circle logic tests
npm run dev     # web UI (needs COOP/COEP headers for SharedArrayBuffer)
```

Testnet CKB from the Nervos Pudge faucet funds each member's channel
(~500 CKB per channel on testnet; no real funds).

## Roadmap / go-to-market

1. Stablecoin (UDT) circles so contributions are denominated in
   rupiah-like stable value, not volatile CKB.
2. WhatsApp-first onboarding for existing arisan groups (invite link =
   circle link), Bahasa Indonesia UI.
3. Reminder + auto-pay scheduling per round; reputation score for
   members who never miss.
4. Mainnet launch with LSP-hosted channels so members never manage
   liquidity themselves.

## Links

- Repo: https://github.com/Angklers/arisan-fiber
- Hosted demo: https://arisan-fiber.vercel.app
- Demo video: https://raw.githubusercontent.com/Angklers/arisan-fiber/main/out/demo.mp4
