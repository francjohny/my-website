---
title: Code Migration Agent
headline: Let the Compiler Check the AI
summary: >-
  Framework upgrades take teams months, and language models can do the work but can't be trusted
  alone. Pairing codemods with a language model, and letting the type checker and the test suite
  approve every change before a person reviews it.
domains: [Developer tooling, AI & ML]
stack: [TypeScript, tree-sitter, Codemods, LLMs, GitHub Actions]
measuredBy: The share of changes merged without human edits, type-check and test pass rates, and reviewer time per change, on public open-source migrations.
lookingFor: Maintainers of an open-source project facing a big migration, as a design partner.
session:
  decide: >-
    How to run your migration: what codemods can handle, where a language model helps, and how to keep
    every change safe.
  review: >-
    Send your migration plan. The memo ranks risks to correctness and timeline, with the changes to
    make.
---

## The problem

Framework upgrades and API migrations across large codebases take teams months. Codemods handle the mechanical cases but stall on the messy ones; language models handle the messy ones but can't be trusted unsupervised.

## The approach

Deterministic codemods make every change they safely can. A language model handles what's left, one small change at a time, and every change must pass the type checker and the existing tests before it's proposed. Changes are grouped into small pull requests, each with an explanation a reviewer can check quickly.

## How it will be measured

The share of changes merged without human edits, type-check and test pass rates, and reviewer time per change, on public migrations in open-source projects.

## Milestones

- [ ] Codemod engine, and a verification harness that runs the type checker and tests.
- [ ] A language-model step for the cases codemods can't handle.
- [ ] Results on public open-source migrations.
