---
id: pd-next
short_title: PD Next
title: "PD Next: Reconciling Prefill and Decode for High-Goodput Sparse-Attention MoE Serving"
authors:
  - Hao Yin
  - Yichen Wang
  - Hanrui Zhang
  - Fangyong Jin
  - Junping Zhao
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.26609
institutions: [rank-computing]
primary_dimension: disaggregation
dimensions: [disaggregation, scheduling, memory]
problems: ["Duplicated expert weights", "Decode stalls behind prefill"]
featured: false
summary: "PD Next separates prompt and decode attention but shares expert GPUs and spare KV capacity, giving decode priority when expert work overlaps."
---

## Why it matters

In a large mixture-of-experts service, assigning a complete model to each phase duplicates expert weights. Moving experts onto separate GPUs saves that space but can leave memory unused on those GPUs and make a short decode wait behind a long prefill.

## Core method

In the [eight-GPU layout](https://arxiv.org/pdf/2612.26609#page=7), two GPUs run prefill attention, two run decode attention and four serve the routed experts. A global page directory pools spare memory from all three groups. Decode can refer to the same main KV pages that prefill populated.

Attention signals an approaching decode operation before its activations reach the experts. The prefill kernel yields at a tile boundary so decode can use the experts, then resumes unfinished work.

## Contributions

Pooling reclaims memory on the expert GPUs for histories. Advance notice limits contention at the shared experts while allowing prefill to use their otherwise idle compute time.

## Strengths and limitations

On one eight-GPU NVLink node serving GLM-5.3 with NVFP4 weights, the [900-second AgentX replay](https://arxiv.org/pdf/2612.26609#page=10) reached 1.73 times the output goodput of the strongest split baseline, the cache-aware 1P1D configuration with four-way data parallelism. The comparison uses 120 versus 60 active sessions under the same 10-second first-token and 20-ms per-token targets. The shorter replay samples less context than a full session run.

## What to improve

Repeat the comparison at equal concurrency over the full AgentX profiles. Record remote page reads and decode waits at expert boundaries to separate memory gains from scheduling gains.

## Connections

[DistServe](../distserve/index.md) gives each phase independent model workers. PD Next keeps attention separate but reunites both phases at the experts, exchanging some isolation for more KV space.
