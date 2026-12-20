---
id: vertumnus
short_title: "Vertumnus"
title: "Adaptive Context Parallelism for Production LLM Serving"
authors:
  - Jiarui Guo
  - Rongle Wang
  - Peijun Huang
  - Zongwei Lv
  - Ziqing Wang
  - Kan Liu
  - Tao Lan
  - Lin Qu
  - Xiaolin Wang
  - Tong Yang
year: 2026
date: 2026-09-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2609.04774v1
institutions:
  - pku
  - alibaba
primary_dimension: scaling
dimensions:
  - scaling
  - routing
  - memory
problems:
  - Changing prompt lengths
  - Cache locality during worker resizing
featured: false
summary: "Vertumnus routes prompts to differently sized context-parallel groups and reshapes those groups as the balance between long inputs and concurrent requests changes."
---

## Why it matters

A long uncached input may justify splitting attention across four GPUs. A request of the same length with nearly all its prefix cached may finish sooner on two GPUs and leave another pair available.

## Core method

For each worker the router estimates queueing time and prefill time after prefix reuse. A GPU-time charge discourages tying up extra ranks for small latency gains. The workers can therefore differ in how many GPUs divide one context.

Over longer windows the [controller](https://arxiv.org/pdf/2609.04774v1#page=6) can split a wide worker in two for concurrency or merge siblings for longer prompts. It favors transitions that drain quickly and need few cache copies. After a merge it marks missing blocks for reconciliation before counting them as usable hits.

## Contributions

Request placement and worker resizing share information about prefix availability. Persistent GPU processes can activate previously prepared groups without reloading the entire model.

## Strengths and limitations

On the production replay at the highest tested rate, Qwen3-30B-A3B achieved 28.1% lower mean first-token latency than the strongest baseline in the [reported comparison](https://arxiv.org/pdf/2609.04774v1#page=10). Of 64 H20-3e GPUs, 40 handled prefill and 24 handled decode. The authors provisioned decode to avoid a bottleneck, so this does not measure a saturated decoder’s response to faster admissions.

## What to improve

Hold total GPUs constant and reduce the decode allocation. Compare dynamic and fixed context groups on completion time, worker drain intervals and bytes copied after merges.

## Connections

[HeteroScale](../heteroscale/index.md) changes both phase pools at a profiled ratio. Vertumnus holds the phase budgets fixed and regroups prefill GPUs to trade single-prompt latency against concurrency.
