---
title: Simulation Lab
headline: "Find the Bug Before Production Does: Deterministic Simulation Testing"
summary: >-
  Distributed systems fail in orders no test suite thinks to try. How simulating the network,
  clocks and disks in one process turns rare race conditions into bugs you can replay from a
  single seed.
domains: [Distributed systems, Developer tooling]
featured: true
stack: [Go, Raft, Fault injection, Linearizability checking]
measuredBy: Bugs found per simulated hour, the share of failures that reproduce exactly from their seed, and violations caught that black-box tests miss.
lookingFor: A Go engineer who knows Raft, or a team running a distributed database that wants its rarest bugs found first.
session:
  decide: >-
    Where deterministic simulation testing would catch your system's worst bugs, and what it would take
    to adopt it.
  review: >-
    Send the design of your replication, consensus or storage layer. The memo ranks the failure modes
    most likely to bite, with the tests that would catch them.
---

## The problem

Distributed systems fail in interleavings that ordinary tests never try: a partition during leader election, a disk that stalls during a snapshot, a clock that jumps. When such a bug appears in production it is rarely reproducible, so it is rarely truly fixed.

## The approach

Run the whole cluster in a single process with a simulated network, clock and disk, all driven by one random seed. The simulator injects partitions, crashes, message reordering and slow disks, records every client operation, and checks the history for linearizability. Any failure can be replayed exactly by re-running its seed.

## How it will be measured

Bugs found per simulated hour of operation, the share of failures that reproduce exactly from their seed, and the number of violations caught that black-box fault-injection tests miss.

## Milestones

- [ ] A Raft key-value store whose network, time and storage go through swappable interfaces.
- [ ] A deterministic simulator with fault injection.
- [ ] Linearizability checking, seed replay, and a write-up of the bugs found.
