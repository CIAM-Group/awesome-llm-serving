---
id: "power-planning"
short_title: "Power-aware planning"
title: "When Power Is the Limit: Power-Aware Planning for LLM Training and Serving on AMD Instinct GPUs"
authors: ["Anshu Raina","Rajesh Poornachandran","Yanyuan Qin","Kailash Gogineni","Ravi Gupta","Shiksha Patel","Peyman Razaghi","Lorri Rao","Yao Fu","Meena Arunachalam","Zhenyu Gu","Emad Barsoum"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.35957v1"
institutions: ["amd"]
primary_dimension: "scaling"
dimensions: ["scaling","disaggregation","evaluation"]
problems: ["Site power limits","Prefill and decode capacity"]
featured: false
summary: "A planner assigns GPUs and power caps to separate prefill and decode pools so that both phases meet their latency targets under a shared budget."
---

## Why it matters

A site may have eight GPUs but too little power to run them all at full speed. Turning off three GPUs changes parallelism. Capping all eight equally can slow prompt processing enough to invalidate the original serving plan.

## Core method

The [planner](https://arxiv.org/pdf/2612.35957v1#page=5) profiles each pool at full speed. A model of clock speed under a cap then adjusts the rate and latency of each candidate. Prompt processing spends more time on compute, while decoding spends more time reading weights and cached states. A watt need not buy the same speedup in both pools.

The planner discards configurations that miss the output token deadline or exceed the budget. It limits prefill utilization to leave room for queueing. After converting prompt capacity into output tokens per second, the slower pool determines the score.

## Contributions

The paper separates choosing a deployment from enforcing a cap. A planned deployment can leave GPUs idle even when more are physically available.

## Strengths and limitations

On eight MI325X GPUs serving Qwen3-8B, [Table 6](https://arxiv.org/pdf/2612.35957v1#page=14) reports that the plan met both targets in all six capped interactive and chat cases. The uniform cap missed the output token deadline in four. For interactive traffic at 70% power the miss was only 0.1 ms. These are host measurements, unlike the [64 GPU projections](https://arxiv.org/pdf/2612.35957v1#page=12).

## What to improve

Repeat the sweep with bursty arrivals and measure tail latency when the prompt length distribution drifts away from the profile.

## Connections

[DistServe](../distserve/index.md) sizes distinct prompt and generation pools under latency constraints. Power-aware planning keeps that split and searches cap settings as well, since lower clocks can change which pool limits throughput.
