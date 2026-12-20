---
id: ragcache
short_title: "RAGCache"
title: "RAGCache: Efficient Knowledge Caching for Retrieval-Augmented Generation"
authors: ["Chao Jin", "Zili Zhang", "Xuanlin Jiang", "Fangyue Liu", "Shufan Liu", "Xuanzhe Liu", "Xin Jin"]
year: 2025
date: "2025-09-01"
venue: "ACM TOCS"
paper_url: https://chaojin0310.github.io/files/papers/TOCS25-RAGCache.pdf
institutions: [pku, bytedance-seed]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Order-sensitive document caching", "Retrieval latency"]
featured: false
summary: "RAGCache indexes document sequences as paths so the generator can start on partial retrieval results and retain matching work as the search improves."
---

## Why it matters

A retrieval engine can return an early shortlist before it finishes searching. Starting generation immediately saves time only if enough of the early document order survives.

## Core method

The [knowledge tree](https://chaojin0310.github.io/files/papers/TOCS25-RAGCache.pdf#page=9) stores a document under the path of documents preceding it. Nodes refer to KV state in GPU or host memory. Replacement considers size, frequency and the cost of rebuilding a missing path. During [pipelined search](https://chaojin0310.github.io/files/papers/TOCS25-RAGCache.pdf#page=14), an updated shortlist retains the longest common document prefix and invalidates speculative work beyond that point.

## Contributions

The same prefix test determines both what an arriving request can reuse and how far an ongoing speculative generation must roll back.

## Strengths and limitations

On Dataset-X with Mistral 7B and Llama 2 7B on a single A10G, [Figure 16](https://chaojin0310.github.io/files/papers/TOCS25-RAGCache.pdf#page=19) reports a 1.2× to 2.1× improvement in mean first-token time over SGLang. A document moved to the start of the list can invalidate the entire old path even if most documents remain.

## What to improve

Control how often the first retrieved document changes. Compare pipelining with waiting for final retrieval on discarded prompt tokens and tail first-token latency.

## Connections

[SGLang](../sglang/index.md) indexes exact token prefixes. RAGCache indexes ordered documents and uses prefix matches to reconcile successive retrieval results across memory tiers.
