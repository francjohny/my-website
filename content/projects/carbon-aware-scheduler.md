---
title: Carbon-Aware Scheduler
headline: Run It When the Wind Blows
summary: >-
  Much of the work in a data center could run hours later or in another region without anyone
  noticing, while the carbon intensity of the grid varies severalfold. Scheduling flexible jobs
  against carbon forecasts and deadlines, as an optimization problem a Kubernetes cluster can solve.
domains: [Cloud & platform, Algorithms & optimization]
stack: [Go, Kubernetes, OR-Tools, Time-series forecasting]
measuredBy: Emissions avoided against running every job immediately, deadline misses and cost change, backtested on public cluster traces and grid data.
lookingFor: A Kubernetes scheduler contributor, and a team with flexible batch or training workloads.
session:
  decide: >-
    How much of your compute could move in time or region, the likely emissions and cost savings, and
    where to start.
  review: >-
    Send your scheduling setup or sustainability plan. The memo ranks the savings you're leaving on
    the table, with the changes to make.
---

## The problem

Much of the work in a data center, from nightly batch jobs to model training, could run a few hours later or in another region without anyone noticing. The carbon intensity of electricity varies severalfold across hours and regions, yet schedulers ignore it.

## The approach

Forecast carbon intensity by region and hour from public grid data, then solve a deadline-constrained scheduling problem that decides when and where each flexible job runs, accounting for capacity and the cost of moving data. It runs as a Kubernetes scheduler plugin, so teams only label which jobs can wait, and until when.

## How it will be measured

Emissions avoided compared with running every job immediately, deadline misses (the target is none) and the change in cost, backtested on public cluster traces and historical grid data.

## Milestones

- [ ] Carbon-intensity forecasts from public grid data.
- [ ] Scheduling model, and a simulator for backtests.
- [ ] Kubernetes scheduler plugin and a backtest report.
