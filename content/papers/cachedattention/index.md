---
id: cachedattention
short_title: "CachedAttention"
title: "Cost-Efficient Large Language Model Serving for Multi-turn Conversations with CachedAttention"
authors: ["Bin Gao", "Zhuomin He", "Puru Sharma", "Qingxuan Kang", "Djordje Jevdjic", "Junbo Deng", "Xingkun Yang", "Zhou Yu", "Pengfei Zuo"]
year: 2024
date: "2024-07-01"
venue: "USENIX ATC"
paper_url: https://www.usenix.org/system/files/atc24-gao-bin-cost.pdf
institutions: [nus, sjtu, huawei-cloud]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Conversation history replay", "Cache transfer stalls"]
featured: false
summary: "CachedAttention uses the execution queue to fetch conversation history ahead of time and overlaps layer transfers with computation on a new turn."
---

## Why it matters

A user returns after the GPU has served many other sessions. Replaying the entire conversation wastes compute, yet retrieving all of its keys and values before starting can leave the GPU idle.

## Core method

The [controller](https://www.usenix.org/system/files/atc24-gao-bin-cost.pdf#page=6) uses scheduling hints to fetch an upcoming session from disk to host memory. It stages the first layers in a GPU buffer, then overlaps computation for the new tokens with copying later layers. The service saves new state for the following turn.

## Contributions

The system treats disk reads and GPU copies as separate scheduling problems. Queue lookahead gives the slower disk a head start while layer order determines when each GPU copy must finish.

## Strengths and limitations

On the four-A100 testbed with 9,000 ShareGPT conversations, [Figure 14](https://www.usenix.org/system/files/atc24-gao-bin-cost.pdf#page=10) reports an 85% reduction in first-token latency for LLaMA 13B against recomputing history. If an urgent request changes the planned order, prefetched bytes can occupy memory before they are needed.

## What to improve

Insert priority arrivals at controlled rates. Compare queue-aware fetching with demand loading on wasted reads and tail time to first token.

## Connections

[PagedAttention](../vllm/index.md) can restore a preempted sequence from CPU blocks or recompute it. CachedAttention plans for a longer interruption between turns, using the queue to fetch history from disk before the next turn runs.
