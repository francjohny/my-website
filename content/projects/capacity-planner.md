---
title: Capacity Planner
headline: Your Cloud Bill Is an Optimization Problem
summary: >-
  Most companies buy reserved capacity with a spreadsheet and a guess. Framing commitments as a
  stochastic optimization problem, and showing finance the trade-off curve instead of a single
  number.
domains: [Cloud & platform, Algorithms & optimization]
featured: true
stack: [Python, HiGHS, Quantile forecasting, Cloud billing exports]
measuredBy: Cost and service-level violations against common rules of thumb, backtested on public cluster usage traces.
lookingFor: A FinOps or platform team willing to backtest against anonymized billing data.
session:
  decide: >-
    Whether to commit, how much and on what terms, with the cost-versus-risk trade-off spelled out.
  review: >-
    Send your current commitment plan or FinOps process. The memo ranks where it overpays or
    over-commits, with fixes.
---

## The problem

Cloud commitments such as reserved instances and savings plans are among the largest financial decisions an engineering organization makes, and they are usually made in a spreadsheet with a single demand forecast. Commit too little and you overpay on demand; commit too much and you pay for idle capacity for years.

## The approach

1. Forecast demand as quantiles rather than a single line, so the uncertainty is explicit.
2. Solve a stochastic mixed-integer program that chooses commitment levels, terms and spot exposure to minimize expected cost while meeting a service-level target.
3. Show the trade-off curve between cost and risk, and the marginal cost of each constraint, so finance and engineering decide together.

## How it will be measured

Total cost and service-level violations compared with common rules of thumb, such as committing to the minimum of the last 30 days, backtested on public cluster usage traces such as Google's cluster data.

## Milestones

- [ ] Quantile demand forecasts and a deterministic commitment model.
- [ ] A stochastic version with spot interruptions and a service-level constraint.
- [ ] Backtests on public traces, and a report finance can read.
