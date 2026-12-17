---
title: Org Twin
headline: "Simulate the Reorg: Digital Twins for Engineering Organizations"
summary: >-
  Leaders run org changes as one-shot experiments on real people. Borrowing simulation from
  operations research to test team splits and work-in-progress limits before committing to them.
domains: [Engineering leadership, Algorithms & optimization]
stack: [Python, SimPy, LLM agents]
measuredBy: Backtests against historical delivery data, plus queueing sanity checks such as Little's Law.
lookingFor: Engineering leaders with delivery data, such as DORA metrics or ticket history, and a reorganization they're weighing.
session:
  decide: >-
    What the reorganization you're weighing is likely to do to lead time, throughput and on-call load,
    and which alternatives to compare.
  review: >-
    Send your proposed org design. The memo ranks the handoffs, queues and dependencies most likely
    to slow delivery, with alternatives.
---

## The problem

Engineering leaders run reorganizations as one-shot experiments on real people. Team splits, new handoffs and work-in-progress limits change delivery in ways that are hard to predict and expensive to reverse.

## The approach

An agent-based, discrete-event model of an engineering organization: teams with capacity, work items with dependencies, queues, incidents and context switching, calibrated against DORA metrics. Leaders try a change in the model first, such as splitting a team or capping work in progress, and compare lead time, throughput and incident load.

## How it will be measured

Backtests that replay historical delivery data and compare predicted with actual lead times, plus queueing sanity checks such as Little's Law.

## Milestones

- [ ] Discrete-event model of teams, queues and dependencies.
- [ ] Calibration from DORA-style delivery data.
- [ ] Scenario comparison for common reorganizations.
