---
id: albus
short_title: "Albus"
title: "Albus: Network-Aware Expert Localization and Dynamic Balancing with Unified Scheduling for MoE Serving"
authors:
  - Xuhao Lu
  - Kaidi Fu
  - Jianchao Tan
  - You Wu
  - Pingwei Sun
  - Yuchen Xie
  - Xunliang Cai
year: 2026
date: 2026-10-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.23026v1
institutions:
  - meituan
primary_dimension: routing
dimensions:
  - routing
  - scheduling
problems:
  - Cross-node expert traffic
  - Uneven expert load
featured: false
summary: "Albus favors nearby experts during token routing and prepares replicas for predicted demand, with an option to preserve the original expert choices."
---

## Why it matters

Two experts near the cutoff for a token may have almost identical scores. Picking the remote one can add an entire network round trip. Forcing everything local can instead overload the same few GPUs.

## Core method

Albus can boost local home experts before top-k selection while keeping original scores for output weighting. This can change which experts execute. Independently, a planner uses predicted demand by source and expert to assign destinations and fill spare replica slots.

[Figure 3](https://arxiv.org/pdf/2612.23026v1#page=5) shows how the planner prepares the next layer. One buffer supplies the active experts while another receives new weights from nearby GPUs or the host. Actual routing at the next layer determines which experts run.

## Contributions

The ablation disables the locality multiplier while retaining replica balancing. That separates the benefit of moving weights from the extra gain of changing model decisions.

## Strengths and limitations

In [Figure 5](https://arxiv.org/pdf/2612.23026v1#page=9), GLM-4.7 prefills on PG-19 prompts up to 8K tokens averaged 105.7K tokens/s versus 75.5K for native SGLang across four eight-GPU nodes. Keeping the original top-k choices yielded 91.9K. The full speedup therefore cannot be attributed to a behavior-preserving scheduling change.

## What to improve

Hold replica capacity fixed and vary inter-node bandwidth. Track throughput, expert substitutions and task accuracy at each locality multiplier, including the unmodified router.

## Connections

[Gimbal](../gimbal/index.md) uses the source of token traffic to place experts closer to demand. Albus also lets locality change which experts the gate selects, exchanging potential output changes for fewer remote destinations.
