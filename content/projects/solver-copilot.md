---
title: Solver Copilot
headline: "From English to Optimal: LLMs as Operations Research Modelers"
summary: >-
  Language models can't solve scheduling problems, but they can write the model a solver needs.
  How to generate constraint models from plain English, verify them before trusting them, and
  explain the answers so planners believe them.
domains: [Algorithms & optimization, AI & ML]
featured: true
stack: [Python, OR-Tools CP-SAT, Structured LLM outputs, Property-based testing]
measuredBy: Modeling accuracy and optimality gap on the public NL4Opt benchmark, against hand-written models.
lookingFor: An operations research practitioner, and a planning team with a real rostering or routing problem to test against.
session:
  decide: >-
    Whether your scheduling or routing problem suits a constraint solver, how to model it, and where a
    language model can help.
  review: >-
    Send your current planning model or heuristic. The memo ranks modeling errors, missing constraints
    and the quickest wins in plan quality or solve time.
---

## The problem

Planning problems such as staff rosters, delivery routes and production schedules are solved well by constraint solvers, but writing the model takes an operations research specialist. Language models can describe a problem fluently and still get the model subtly wrong: one constraint written backwards produces a confident plan that is infeasible or far from optimal.

## The approach

1. A language model turns the plain-English description into a typed intermediate representation (sets, parameters, decision variables, constraints and an objective) using structured outputs rather than free-form code.
2. A verifier generates small instances whose right answer is known or can be brute-forced, and checks the model against them before anyone trusts it.
3. Google's CP-SAT solver finds the optimum on the real data.
4. The copilot explains the result: which constraints bind, and what relaxing each one would buy, found by re-solving with that constraint loosened.

## How it will be measured

Modeling accuracy and optimality gap on the public NL4Opt benchmark, compared with hand-written models, plus the share of modeling errors the verifier catches before solving.

## Milestones

- [ ] Intermediate representation and CP-SAT code generation for scheduling problems.
- [ ] Instance generator and verifier, with first NL4Opt results.
- [ ] Explanations of binding constraints, and a public demo.
