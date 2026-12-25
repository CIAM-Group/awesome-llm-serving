---
id: moeving
short_title: MoEving
title: "Beyond Token Balance: Chasing the Drifting Optimum of Expert Placement in MoE Serving"
authors: [Yicheng Xing, Xiayi Wang, Dahu Feng, Jianan Zhang, Yuping Zhao, Rong Zhao]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.37069v1
code_url: https://github.com/myonie-git/moeving
institutions: [tsinghua, pku]
primary_dimension: routing
dimensions: [routing, scheduling]
problems: ["Expert placement under workload drift", "Communication and compute imbalance"]
featured: false
summary: "MoEving prices expert placements by predicted execution time, spreads short bursts over replicas and moves weights when the request mix has drifted far enough."
---

## Why it matters

If a token selects two experts on one GPU, the system can send its activation once and combine the results there. Moving one expert to another GPU may even out token counts while adding a second network round trip. Whether the move helps depends on the links and when each GPU can start communicating.

## Core method

For each candidate layout, the evaluator counts work per expert and reconstructs traffic in both directions. It carries each rank's ready time through dispatch, expert computation and the return of results. [Equations 2 and 3](https://arxiv.org/pdf/2612.37069v1#page=6) explain how a placement becomes a predicted finishing time. The optimizer tests changes near the slowest stage and updates only the affected traffic and assignments.

[Figures 9 to 11](https://arxiv.org/pdf/2612.37069v1#page=8) separate three kinds of change. Replicas absorb short fluctuations without moving weights. A sustained change in routed token counts triggers a new search from the current layout. A shift in incoming languages or tasks can start that search early.

## Contributions

The same cost model can hold a batch fixed and move experts, or hold the placements fixed and assign waiting requests to clusters. This lets the scheduler account for how an arrival fits the experts already in place.

## Strengths and limitations

The authors [timed eight segments](https://arxiv.org/pdf/2612.37069v1#page=12) from a day of Qwen3-235B trace replay. Relative to token balancing, latency fell by 18.0% on eight A100s and 43.4% on eight RTX 3090s. The separate weeklong study of how often to move weights uses predicted step times, so it does not establish a weeklong reduction in user latency.

## What to improve

Replay the same changes in traffic under competing network load. Compare predicted and measured placement rankings before and after recalibrating link costs.

## Connections

[Gimbal](../gimbal/index.md) uses a matrix of source engines and experts to weigh remote traffic against load balance. MoEving also tracks which experts a single token uses together. That finer record distinguishes two transfers from one shared transfer even when aggregate expert counts match.
