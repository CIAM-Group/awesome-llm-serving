---
id: distserve
short_title: DistServe
title: "DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving"
authors:
  - Yinmin Zhong
  - Shengyu Liu
  - Junda Chen
  - Jianbo Hu
  - Yibo Zhu
  - Xuanzhe Liu
  - Xin Jin
  - Hao Zhang
year: 2024
date: 2024-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi24-zhong-yinmin.pdf
code_url: https://github.com/LLMServe/DistServe
institutions:
  - pku
  - ucsd
  - stepfun
primary_dimension: disaggregation
dimensions:
  - disaggregation
  - scheduling
  - scaling
  - evaluation
problems:
  - Prefill and decode disaggregation
  - GPU placement
  - Per-GPU goodput
featured: true
summary: DistServe separates prefill and decoding across GPUs and searches placement plans for the highest request rate per GPU that meets both latency targets.
---

## Why it matters

A customer may get a fast first token but find the rest of an answer slow to arrive. DistServe measures per-GPU goodput as the highest request rate per GPU at which a required fraction of requests meet both time to first token and average time per output token targets.

## Core method

DistServe assigns prefill and decoding to separate GPU pools. Its [placement algorithms](https://www.usenix.org/system/files/osdi24-zhong-yinmin.pdf#page=8) use arrival and sequence length distributions to simulate candidate parallelism plans. A binary search estimates the maximum sustainable rate for a plan. With fast links between machines, the system can optimize the phases independently and replicate each to meet demand.

When links between machines are slow, the planner places corresponding prefill and decode pipeline stages on the same machine. Their GPUs can transfer the key and value cache over NVLink. At runtime a controller sends a prompt to the shortest prefill queue and selects a lightly loaded decoder. The decoder [pulls the cache](https://www.usenix.org/system/files/osdi24-zhong-yinmin.pdf#page=9) when ready, letting the prefill GPU buffer completed prompts during bursts.

## Contributions

- Makes phase placement and parallelism explicit choices under a joint latency target.
- Uses the cluster's network topology to constrain where cache transfers occur.

## Strengths and limitations

In [Figure 8](https://www.usenix.org/system/files/osdi24-zhong-yinmin.pdf#page=11), DistServe sustained 2.0 to 4.6 times the per-GPU request rate of the tested vLLM baseline across three OPT models on ShareGPT at 90% target attainment. The testbed had 32 A100 GPUs and used simulated Poisson arrivals. A small deployment has fewer feasible placements. A workload shift can also leave one pool saturated while the other sits idle.

## What to improve

Replay abrupt shifts between long prompts and long answers. Measure queue growth, cache transfer delays and missed targets while the system replans and reloads weights.

## Connections

[Splitwise](../splitwise/index.md) independently explores phase separation with hardware and power choices. [Sarathi-Serve](../sarathi-serve/index.md) bounds prompt work inside a shared batch and avoids the cache handoff between pools.
