import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createCircle,
  expectedPayers,
  roundWinner,
  recordPayment,
  closeRound,
  circleSummary,
} from "../src/arisan.js";

const CKB = 100_000_000;

test("happy path 3 members x 3 rounds, direct member-to-winner payments", () => {
  const c = createCircle({ members: ["alice", "bob", "carol"], contributionShannons: 10 * CKB });
  const all = new Set(c.members);
  for (const expected of ["alice", "bob", "carol"]) {
    const winner = roundWinner(c, all);
    assert.equal(winner, expected);
    for (const payer of expectedPayers(c, winner)) {
      recordPayment(c, { from: payer, to: winner, paymentHash: `0x${c.round}${payer}` });
    }
    closeRound(c, winner);
  }
  const s = circleSummary(c);
  assert.equal(s.status, "finished");
  // Each member pays 2 rounds and receives 2 contributions: net zero.
  for (const m of s.members) assert.equal(m.paidShannons, m.receivedShannons);
});

test("missed payment skips payout, never ejects", () => {
  const c = createCircle({ members: ["alice", "bob", "carol"], contributionShannons: 10 * CKB });
  // Round 1: alice wins; bob misses his payment, only carol pays.
  let winner = roundWinner(c, new Set(c.members));
  assert.equal(winner, "alice");
  recordPayment(c, { from: "carol", to: "alice", paymentHash: "0xr1carol" });
  closeRound(c, "alice");
  // Round 2: bob did not contribute last round -> skipped, carol wins.
  winner = roundWinner(c, new Set(["alice", "carol"]));
  assert.equal(winner, "carol");
  recordPayment(c, { from: "alice", to: "carol", paymentHash: "0xr2alice" });
  recordPayment(c, { from: "bob", to: "carol", paymentHash: "0xr2bob" });
  closeRound(c, "carol");
  // Round 3: bob contributed in round 2 -> eligible again, receives.
  winner = roundWinner(c, new Set(["alice", "bob", "carol"]));
  assert.equal(winner, "bob");
  recordPayment(c, { from: "alice", to: "bob", paymentHash: "0xr3alice" });
  recordPayment(c, { from: "carol", to: "bob", paymentHash: "0xr3carol" });
  closeRound(c, "bob");
  assert.equal(circleSummary(c).status, "finished");
});

test("double contribution and non-member rejected", () => {
  const c = createCircle({ members: ["alice", "bob"], contributionShannons: CKB });
  recordPayment(c, { from: "bob", to: "alice", paymentHash: "0x1" });
  assert.throws(() => recordPayment(c, { from: "bob", to: "alice", paymentHash: "0x2" }));
  assert.throws(() => recordPayment(c, { from: "mallory", to: "alice", paymentHash: "0x3" }));
});
