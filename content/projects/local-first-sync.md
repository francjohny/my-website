---
title: Local-first Sync Engine
headline: The Server Is Optional
summary: >-
  Apps that stall when the network drops are a design choice, not a law of nature. How CRDTs let
  every device keep a full copy, edit offline and merge without conflicts, and what it takes to
  make sync fast, compact and safe across app versions.
domains: [Systems design, Distributed systems]
stack: [Rust, WebAssembly, CRDTs, TypeScript, WebSockets]
measuredBy: Convergence across millions of randomized concurrent edits, plus sync latency and storage overhead against Automerge and Yjs.
lookingFor: A Rust engineer who has worked with CRDTs, and an app team that needs offline editing.
session:
  decide: >-
    Whether local-first suits your app, which sync approach or CRDTs to use, and how to migrate.
  review: >-
    Send your sync or offline design. The memo ranks conflict, data-loss and schema-migration risks,
    with fixes.
---

## The problem

Most apps treat the server as the only real copy of the data, so they stall when the network drops and can lose work when two people edit the same thing. Local-first software keeps a full copy on every device and syncs in the background, but the sync layer is where most attempts break: merges that silently drop edits, histories that grow without limit, and clients on different app versions that can't read each other's data.

## The approach

- A document store built on conflict-free replicated data types (CRDTs) for text, lists and maps, written in Rust and compiled to WebAssembly so one core runs in browsers, servers and mobile apps.
- A sync protocol that exchanges only the changes each side is missing, and compacts history once every replica has seen it.
- Schema migrations that let clients on different app versions keep syncing.

## How it will be measured

Property-based tests that apply millions of randomized concurrent edits, with simulated partitions and reconnections, and check that every replica ends up in the same state. Sync latency, memory and storage overhead are benchmarked against Automerge and Yjs.

## Milestones

- [ ] CRDT core for text, lists and maps, with convergence property tests.
- [ ] Sync protocol with history compaction.
- [ ] An offline-first demo app and published benchmarks.
