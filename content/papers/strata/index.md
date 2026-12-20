---
id: strata
short_title: Strata
title: "Strata: Hierarchical Context Caching for Long Context Language Model Serving"
authors:
  - Zhiqiang Xie
  - Ziyi Xu
  - Mark Zhao
  - Yuwei An
  - Vikram Sharma Mailthody
  - Scott Mahlke
  - Michael Garland
  - Christos Kozyrakis
year: 2026
date: 2026-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi26-xie-zhiqiang.pdf
code_url: https://github.com/sgl-project/sglang
institutions:
  - stanford
  - nvidia
  - sjtu
  - cu-boulder
  - cmu
  - michigan
primary_dimension: memory
dimensions:
  - memory
  - scheduling
problems:
  - Hierarchical KV caching
  - Long-context prefill
featured: true
summary: Strata tracks pending prefix computations and schedules useful work around transfers of cached context from host memory.
---

## Why it matters

A request can match almost its entire prompt in the host cache and still wait a long time for its first token. The longer the match, the more state may need to cross the CPU to GPU link and the less fresh computation remains to hide the transfer.

## Core method

Strata keeps small KV pages on the GPU to preserve fine-grained prefix matches. A GPU kernel copies fragments in parallel and translates between layer-first storage on the GPU and a page-first layout that groups a page's layers together on the host. Attention can start once the data for its layer is ready.

The scheduler treats two queries for the same document differently depending on where the prefix is. If one query is still computing it, a temporary tree entry tells the scheduler to defer a second long match. If the prefix is ready in host memory, both queries can share a transfer in one batch.

[Algorithm 1](https://www.usenix.org/system/files/osdi26-xie-zhiqiang.pdf#page=8) starts each batch with the queue head and favors combinations with enough fresh computation to cover loading. When a transfer still dominates, the engine can issue a decode batch while prefill waits.

## Contributions

- A hierarchy-aware prefix tree distinguishes work in progress from reusable state.
- Separate layouts let the attention kernel and storage transfers use different access patterns.
- A controlled experiment varies how far apart requests for the same context arrive.

## Strengths and limitations

On Qwen2.5-14B with LooGLE on an H200, [Figure 11](https://www.usenix.org/system/files/osdi26-xie-zhiqiang.pdf#page=12) shows a 42% peak throughput gain from avoiding duplicate computation when queries for each document arrive together. The gain disappears when they are spaced far apart. The evaluation uses synthetic arrivals and emphasizes average first-token latency. Reordering can still hurt individual deadlines.

## What to improve

Measure tail latency by tenant under bursty arrivals and compare the scheduler with one that caps how long a request can wait for a shared prefix.

## Connections

Strata extends the radix tree in [SGLang](../sglang/index.md) with memory tiers and transient entries. The linked code is the upstream engine, whose [HiCache documentation](https://docs.sglang.io/docs/advanced_features/hicache_design) describes the storage hierarchy.
