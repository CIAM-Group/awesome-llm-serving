---
id: mooncake
short_title: Mooncake
title: "Mooncake: Trading More Storage for Less Computation — A KVCache-centric Architecture for Serving LLM Chatbot"
authors:
  - Ruoyu Qin
  - Zheming Li
  - Weiran He
  - Jialei Cui
  - Feng Ren
  - Mingxing Zhang
  - Yongwei Wu
  - Weimin Zheng
  - Xinran Xu
year: 2025
date: 2025-02-01
venue: FAST
paper_url: https://www.usenix.org/system/files/fast25-qin.pdf
code_url: https://github.com/kvcache-ai/Mooncake
institutions: [moonshot, tsinghua]
primary_dimension: memory
dimensions: [memory, routing, disaggregation]
problems: [Distributed KV caching, Prefix reuse, Request admission]
featured: true
summary: Mooncake routes long prompts by estimating the time to retrieve cached prefixes, wait in a queue and compute the remaining tokens.
---

## Why it matters

Repeated chat turns share a growing prefix. A busy worker may hold the longest matching prefix, yet another worker could fetch that state and finish sooner. The choice depends on how much computation the cache saves and how long the transfer will take.

## Core method

Mooncake Store pools storage across the cluster. Each block of key and value tensors has a key derived from its tokens and preceding context. The same prefix can therefore be located on several machines. Frequently requested blocks spread as workers fetch and retain copies.

The global scheduler, Conductor, estimates time to first token for each prefill worker. [Algorithm 1](https://www.usenix.org/system/files/fast25-qin.pdf#page=9) combines queue time, estimated transfer delay and the cost of computing the uncached suffix. Conductor selects a decoding worker separately and rejects requests predicted to violate either latency target. As prefill runs, the system streams newly computed cache layers to the decoding node.

## Contributions

- Integrates prefix placement, prefill scheduling and admission control in a service with separate decoding workers.
- Provides a [transfer engine and traces](https://github.com/kvcache-ai/Mooncake) for studying cache movement and reuse.

## Strengths and limitations

The controlled evaluation replays traces with a dummy model matching Llama 3 70B. In the 128k-token example in [Figure 14](https://www.usenix.org/system/files/fast25-qin.pdf#page=13), moving from zero to 95% prefix reuse reduces prefill time by 92% and time to first token by 86%. These gains depend on the available prefix. In a separate bandwidth sweep, first-token latency rises sharply below 100 Gbps on the tested synthetic workload.

## What to improve

Report the fraction of rejected requests alongside latency when a popular shared prompt creates a network hotspot. This would separate the benefits of reuse from those of shedding load.

## Connections

[Splitwise](../splitwise/index.md) transfers cache across the phase boundary of a single request. Mooncake also stores and routes reusable state across requests. [HeteroScale](../heteroscale/index.md) studies how to resize both worker pools together as demand changes.
