// Arisan circle state machine (new code, Fiber hackathon Dec 2026).
// Payments themselves move peer-to-peer over Fiber channels:
// each round, every contributing member pays the round winner directly
// (Fiber invoice / keysend). This module only orchestrates schedule,
// contributions, missed-round skipping, and payment-hash bookkeeping.
// No organizer ever holds the pot.

export function createCircle({ members, contributionShannons }) {
  if (!Array.isArray(members) || members.length < 2) {
    throw new Error("circle needs at least 2 members");
  }
  if (new Set(members).size !== members.length) {
    throw new Error("duplicate member");
  }
  if (!Number.isSafeInteger(contributionShannons) || contributionShannons <= 0) {
    throw new Error("contribution must be a positive integer (shannons)");
  }
  return {
    members: [...members], // join order = payout order
    contributionShannons,
    round: 1,
    received: Object.fromEntries(members.map((m) => [m, false])),
    payments: [], // {round, from, to, amountShannons, paymentHash, status}
    status: "active", // active | finished
  };
}

// Members expected to pay in the current round: everyone except the
// designated winner. A member who misses is skipped for payout
// eligibility that round but never ejected.
export function expectedPayers(circle, winner) {
  return circle.members.filter((m) => m !== winner);
}

// Winner of the current round: first member (join order) who has not
// received yet AND contributed this round. `contributed` is a Set of
// member ids with a confirmed Fiber payment this round. The very first
// round has no prior contribution requirement for the first member only
// if they are also paying into later rounds; to keep the rule uniform,
// callers pass the set of members who paid the *previous* round, or all
// members for round 1.
export function roundWinner(circle, contributed) {
  for (const m of circle.members) {
    if (!circle.received[m] && contributed.has(m)) return m;
  }
  return null; // everyone remaining missed: round must be reopened/extended
}

export function recordPayment(circle, { from, to, paymentHash, status = "paid", mode = "live" }) {
  if (circle.status !== "active") throw new Error("circle finished");
  if (!circle.members.includes(from) || !circle.members.includes(to)) {
    throw new Error("non-member payment");
  }
  if (from === to) throw new Error("self payment");
  const dup = circle.payments.some(
    (p) => p.round === circle.round && p.from === from && p.status === "paid",
  );
  if (dup) throw new Error("double contribution this round");
  const entry = {
    round: circle.round,
    from,
    to,
    amountShannons: circle.contributionShannons,
    paymentHash,
    status,
    mode, // live | demo — demo payments must never be shown as on-chain
  };
  circle.payments.push(entry);
  return entry;
}

export function closeRound(circle, winner) {
  if (circle.status !== "active") throw new Error("circle finished");
  if (circle.received[winner]) throw new Error("winner already received");
  circle.received[winner] = true;
  if (circle.members.every((m) => circle.received[m])) {
    circle.status = "finished";
  } else {
    circle.round += 1;
  }
  return circle;
}

export function circleSummary(circle) {
  const paid = circle.payments.filter((p) => p.status === "paid");
  return {
    status: circle.status,
    round: circle.round,
    members: circle.members.map((m) => ({
      id: m,
      received: circle.received[m],
      paidShannons: paid
        .filter((p) => p.from === m)
        .reduce((s, p) => s + p.amountShannons, 0),
      receivedShannons: paid
        .filter((p) => p.to === m)
        .reduce((s, p) => s + p.amountShannons, 0),
    })),
    totalMovedShannons: paid.reduce((s, p) => s + p.amountShannons, 0),
  };
}
