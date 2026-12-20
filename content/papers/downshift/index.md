---
id: downshift
short_title: "Downshift"
title: "Downshift: Workload-Adaptive LLM Serving with Dynamic KV Precision"
authors:
  - Tianle Zhou
  - Yang Zhang
  - Tianyu Wu
  - Zhuohan Wang
  - William Nixon
  - Zhaoyuan Su
  - Juncheng Yang
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.18060v1
institutions:
  - harvard
  - ucsd
  - uchicago
  - snowflake-ai-research
primary_dimension: memory
dimensions:
  - memory
  - scheduling
problems:
  - KV exhaustion during decoding
  - Precision under bursty load
featured: false
summary: "Downshift frees blocks from active sequences by discarding low bits of their KV pages, then raises the precision of new writes when decoding speeds up."
---

## Why it matters

A reasoning request can fit at admission but exhaust memory thousands of tokens later. Pausing another long answer interrupts its stream. Keeping every page at low precision also changes answers during quiet periods.

## Core method

Downshift writes each completed page as separable groups of bits. Releasing the refinement bits turns an INT8 page into an INT4 page without reading and requantizing the whole cache. The attention kernel reads pages of different precisions in one batch.

On an allocation failure the [controller](https://arxiv.org/pdf/2612.18060v1#page=6) looks for other running sequences that can cover the shortfall. If even their combined savings would fall short, it leaves their precision intact and lets vLLM preempt. Slow decode steps can also trigger demotion. Recovery affects future writes, not discarded bits.

## Contributions

The page layout makes precision a decision the scheduler can revisit during a request. An optional verification mode saves discarded bits on the host and withholds provisional tokens until an INT8 check.

## Strengths and limitations

On one H200 serving Qwen3-8B on the FreeInference agent trace, [Section 4](https://arxiv.org/pdf/2612.18060v1#page=8) reports that 99% of requests met both the 2 s first-token and 100 ms mean output-token targets, versus 49% with FP8 and offloading. The host cache and deferred verification are mutually exclusive, so this result does not guarantee identical INT8 outputs.

## What to improve

Vary burst duration at fixed total demand. Compare deferred verification with ordinary demotion on output agreement, host bytes and the longest silence a streaming client sees.

## Connections

[PagedAttention](../vllm/index.md) can swap or recompute a preempted sequence when blocks run out. Downshift keeps the block allocator and adds a chance to free blocks while other sequences keep decoding.

Downshift takes conversation arrival times from [BurstGPT](../burstgpt/index.md) but substitutes long reasoning prompts. The resulting workload puts sustained KV growth under bursty arrivals. [Method and evidence](https://arxiv.org/pdf/2612.18060v1#page=7).
