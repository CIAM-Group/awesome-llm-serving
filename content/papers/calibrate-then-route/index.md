---
id: calibrate-then-route
short_title: "Calibrate Then Route"
title: "Calibrate, Then Route: A Measured Study of Learned Request Routing for Disaggregated LLM Serving"
authors:
  - Srikanta Datta Tumkur
  - Jay Iyer
  - Mehar Simhadri
  - Sai Pavan Kumar
  - Sai Kapil Kumar
  - Ramesh Nampelly
year: 2026
date: 2026-09-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2609.16206v1
institutions:
  - vizuara
primary_dimension: routing
dimensions:
  - routing
  - disaggregation
  - evaluation
problems:
  - Miscalibrated service times
  - Uneven decode backlog
featured: false
summary: "The router benchmarks the target GPUs before comparing predicted request costs with live queue delays at prefill and decode workers."
---

## Why it matters

Two queues can contain the same number of requests but very different amounts of generation work. Even a good length estimate is misleading if the router converts it to seconds at the wrong token rate.

## Core method

A short benchmark measures prefill cost and decode rate under concurrency. At admission [Algorithm 1](https://arxiv.org/pdf/2609.16206v1#page=2) scores each pool separately. Prompt length prices prefill, while predicted output length and KV pressure after admission price the new decode work.

The score also accounts for work already committed to the worker and the request’s latency class. The lowest-cost worker in each pool wins. A ledger updates outstanding work and periodic polls refresh cache occupancy.

## Contributions

The experiment reruns the same scorer with simulation constants and measured constants. This tests whether estimates of new work and measurements of existing backlog use comparable units.

## Strengths and limitations

For three mixed burst traces on Qwen2.5-3B with two prefill and four decode A40s, [Section V](https://arxiv.org/pdf/2609.16206v1#page=4) reports mean goodput of 0.864 after calibration versus 0.819 with simulator constants and 0.836 with round robin. Under severe capacity shortages, greedy selection can concentrate work on one apparent bargain and lose to round robin.

## What to improve

Keep the calibration fixed and compare exhaustive scoring with picking the better of two random workers. Sweep decode capacity and record queue imbalance and p99 first-token latency.

## Connections

[Splitwise](../splitwise/index.md) assigns both workers at admission using queued tokens. Calibrate Then Route also commits to both destinations early but prices predicted work and post-admission cache pressure against measured service times.
