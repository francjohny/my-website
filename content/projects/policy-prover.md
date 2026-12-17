---
title: Policy Prover
headline: Don't Review Access Policies. Prove Them.
summary: >-
  One overly broad access rule can expose an entire system, and code review can't see what a
  change really permits. Turning cloud access policies and firewall rules into logic, so an SMT
  solver can prove what a change allows before it merges.
domains: [Cloud & platform, Systems design]
stack: [Python, Z3 SMT solver, Terraform, Cloud IAM]
measuredBy: The share of seeded access bugs caught, false positives on real-world policies, and seconds per check in CI.
lookingFor: Someone with formal-methods experience, and a platform team with a large Terraform estate.
session:
  decide: >-
    How to verify what your access policies and firewall rules really allow, and where to start.
  review: >-
    Send your access-control design or a sample of your policies. The memo ranks the riskiest access
    paths, with how to close each one.
---

## The problem

One overly broad access policy or firewall rule can expose an entire system, and code review struggles to see what a change actually permits. Policies combine across accounts, roles and resources, so the effective permissions are hard to work out by reading them.

## The approach

Translate the access policies and network rules in a Terraform plan into logical formulas, then use the Z3 SMT solver to answer precise questions before merge: can anyone outside the organization read this storage bucket? Does this change grant any access that wasn't there before? When the answer is yes, show a concrete example request that would now succeed.

## How it will be measured

The share of deliberately seeded access bugs caught, the false-positive rate on real-world policies, and seconds per check in CI.

## Milestones

- [ ] Translation of access policies and network rules into SMT formulas.
- [ ] Before-and-after checks with concrete counterexamples.
- [ ] A CI action and an evaluation on seeded bugs.
