---
id: memserve
short_title: "MemServe"
title: "MemServe: Context Caching for Disaggregated LLM Serving with Elastic Memory Pool"
authors: ["Cunchen Hu", "Heyang Huang", "Junhao Hu", "Jiang Xu", "Xusheng Chen", "Tao Xie", "Chenxi Wang", "Sa Wang", "Yungang Bao", "Ninghui Sun", "Yizhou Shan"]
year: 2024
date: "2024-06-01"
venue: "arXiv"
paper_url: https://arxiv.org/pdf/2406.17565v1
institutions: [huawei-cloud, ucas, ict-cas, pku]
primary_dimension: memory
dimensions: [memory, disaggregation, routing]
problems: ["Cross-instance prefix reuse", "Cache movement costs"]
featured: false
summary: "MemServe tracks reusable prefixes across inference instances and lets a worker decide whether fetching a match is cheaper than recomputing it."
---

## Why it matters

In a split deployment a follow-up question can arrive at a prompt worker while the previous answer's cache is still on a decode worker. A local prefix lookup misses that state.

## Core method

The [global scheduler](https://arxiv.org/pdf/2406.17565v1#page=7) looks up the request in prompt trees and sends cache locations to an instance. The local scheduler groups requests and checks whether reuse pays off for that batch size and cached fraction. When it does, the worker uses the memory pool to bring missing blocks into GPU memory before processing the suffix.

## Contributions

A shared memory interface handles both the transfer between phases of one request and retrieval for a later request. The cost model can decline a cache hit.

## Strengths and limitations

For ShareGPT with Llama 2 13B on one DGX H800 server, the [one-prefill, two-decode comparison](https://arxiv.org/pdf/2406.17565v1#page=9) reports 58% lower mean first-token latency when caching is enabled. This single-server experiment does not establish the benefit across a congested network.

## What to improve

Move one decode instance to another host. At each bandwidth cap compare always fetching a match with the cost model, recording transfer bytes and time to first token.

## Connections

[Splitwise](../splitwise/index.md) transfers a completed prompt to a decode worker. MemServe also needs to locate reusable state when the next prompt arrives.
