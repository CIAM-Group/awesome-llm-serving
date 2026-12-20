---
id: tilekv
short_title: "TileKV"
title: "Rearchitecting the KV Cache for On-CPU LLM Serving"
authors:
  - Gyuyeong Kim
  - Soobin Cho
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.12029v1
code_url: https://github.com/GyuyeongKim/TileKV-public
institutions:
  - yonsei
primary_dimension: memory
dimensions:
  - memory
  - scheduling
problems:
  - Repeated CPU prefix reads
  - Decode stalls on cache hits
featured: false
summary: "TileKV shares prefix reads across attention tiles on CPU and fits prompt chunks around active decodes using estimated read time."
---

## Why it matters

Twenty new tokens can be cheap after a short greeting and expensive after a long cached document. Both hit the cache, but the CPU still has to stream the history through attention, potentially once per tile.

## Core method

For a hit, TileKV groups query rows sharing the same keys and values. It splits the cached prefix across cores so several tiles consume each range together. [Figure 4](https://arxiv.org/pdf/2612.12029v1#page=5) illustrates how the split trades extra passes over the prefix against merging partial results. Intel AMX can multiply the stored INT8 values directly.

The [scheduler](https://arxiv.org/pdf/2612.12029v1#page=6) starts with active decodes and estimates step time as it adds prompts. It shortens a chunk that would exceed the time budget. A prompt about to miss a still attainable first-token deadline can override that limit.

## Contributions

The vLLM CPU implementation connects attention layout to admission control. Warm-document tests keep every document resident to isolate the cost of reading a hit from the cost of a miss.

## Strengths and limitations

With Qwen3-8B on a Xeon Gold 5512U, [Section 5.2](https://arxiv.org/pdf/2612.12029v1#page=8) reports 4.12 times the goodput of BF16-cache vLLM on warm 16K documents at 90% latency target attainment. On chat the gain was only 1.11 times. Shorter, less frequently reused prefixes leave fewer redundant reads to remove.

## What to improve

Fix total prompt length and vary the fraction already cached. Compare step-time prediction errors and streaming stalls for time-based and token-based scheduling with the same INT8 kernel.

## Connections

[Sarathi-Serve](../sarathi-serve/index.md) limits prompt chunks with a token budget after reserving decode slots. TileKV also estimates the cost of reading previous tokens, so two equally sized chunks can receive different admission decisions.
