---
title: Streaming Lakehouse
headline: Exactly Once, or It Didn't Happen
summary: >-
  Streaming pipelines promise fresh data, then quietly duplicate or drop events when a writer
  crashes. Committing Kafka offsets and Apache Iceberg snapshots together, so analytics stays
  seconds fresh and every event lands exactly once.
domains: [Data, Distributed systems]
stack: [Go, Kafka, Apache Iceberg, DuckDB, Object storage]
measuredBy: Freshness from event to query, zero lost or duplicated events under injected failures, and cost per gigabyte against nightly batch loads.
lookingFor: A data engineer who has run Kafka and Iceberg in production, and a team with a real event stream to test against.
session:
  decide: >-
    How to get your events from Kafka into queryable tables exactly once, and the architecture to get
    there.
  review: >-
    Send your pipeline design. The memo ranks the places events can be duplicated, lost or delayed,
    with fixes.
---

## The problem

Analytics teams often wait for nightly batch jobs, and the streaming pipelines that promise fresher data tend to duplicate or drop events when a writer crashes halfway through a commit. The many small files that streaming produces then slow every query down.

## The approach

A writer that reads from Kafka and commits to Apache Iceberg tables in transactions that record which Kafka offsets they contain, so a crash and restart never writes an event twice or skips one. Background compaction merges small files, schemas evolve without rewriting data, and the tables can be queried from DuckDB or any engine that reads Iceberg.

## How it will be measured

Freshness from event to query at the 95th percentile, the number of lost or duplicated events under injected broker, network and process failures (the target is zero), and cost per gigabyte compared with nightly batch loads.

## Milestones

- [ ] Exactly-once Kafka-to-Iceberg writer, with offsets stored in each commit.
- [ ] Compaction and schema evolution.
- [ ] Fault-injection test suite and published benchmarks.
