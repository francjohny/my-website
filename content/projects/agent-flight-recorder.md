---
title: Agent Flight Recorder
headline: Your Agent Needs a Flight Recorder
summary: >-
  Agents fail like distributed systems: nondeterministically, across many steps, rarely the same
  way twice. How tracing, deterministic replay and regression evals turn “it worked yesterday”
  into a fixable bug.
domains: [AI & ML, Developer tooling]
featured: true
stack: [TypeScript, OpenTelemetry, MCP, DuckDB]
measuredBy: Replay fidelity, agreement between LLM graders and human reviewers (Cohen's kappa), and bootstrap confidence intervals on every eval change.
lookingFor: Teams running LLM agents in production who can share anonymized traces, and an OpenTelemetry contributor.
session:
  decide: >-
    How to trace, replay and evaluate your agent, and which failures to fix first.
  review: >-
    Send your agent's architecture and a few failing runs. The memo ranks reliability risks and gaps
    in tracing and evals, with a fix for each.
---

## The problem

Agents fail like distributed systems: nondeterministically, across many steps, and rarely the same way twice. A failure seen in production is usually gone by the time someone tries to reproduce it, so teams end up patching prompts on instinct.

## The approach

- Record every model call, tool call and state change as OpenTelemetry spans, following the GenAI semantic conventions so existing tracing backends can read them.
- Replay a recorded run deterministically by serving the recorded model and tool responses, then let a developer change one step and re-run from that point.
- Turn any recorded failure into a regression test, and cluster failures by their first divergent step so teams fix causes rather than symptoms.

## How it will be measured

Replay fidelity (the share of runs that make identical decisions on replay), agreement between LLM graders and human reviewers measured with Cohen's kappa, and bootstrap confidence intervals on every change to an eval score.

## Milestones

- [ ] Recorder SDK for TypeScript agents and a DuckDB trace store.
- [ ] Deterministic replay with step-level edits.
- [ ] Failure clustering and regression-test export.
