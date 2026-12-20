---
id: stint
short_title: "Stint"
title: "Making Preemption Productive in Long-Output LLM Serving"
authors:
  - Ziji Shi
  - Xinyi Wan
  - Chaoyi Ruan
  - Guangxing Huang
  - Min Lin
  - Jialin Li
year: 2026
date: 2026-11-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2611.20106v1
institutions:
  - nus
  - sea-ai-lab
primary_dimension: scheduling
dimensions:
  - scheduling
  - memory
problems:
  - Repeated eviction without progress
  - Long decode stalls
featured: false
summary: "Stint saves interrupted KV on the host and gives an aging request a protected stretch of fresh decoding after restoration."
---

## Why it matters

Restoring a long answer can take the last free GPU pages. If the scheduler immediately evicts that request again, copying the history back bought the user no new tokens.

## Core method

When space runs out, Stint uses remaining-length estimates from hidden states to favor requests near completion. It packs a victim's KV into host memory, using contiguous extents where possible and overlapping copies with packing.

[Figure 5](https://arxiv.org/pdf/2611.20106v1#page=7) follows the return trip. After five seconds a stalled request becomes eligible for priority recovery. Each replica protects one request at a time, starting with the oldest eligible stall. Protection covers restoration and up to 64 new tokens. The request then competes normally. Five seconds is not an upper bound on waiting.

## Contributions

The scheduler treats resumption and subsequent progress as one decision. The evaluation reports both request-level output speed and the pauses hidden by averaging over a whole answer.

## Strengths and limitations

On fixed IMO-AnswerBench replays at four requests per second, Qwen3-32B ran on eight H200s. In [Table 2](https://arxiv.org/pdf/2611.20106v1#page=11) Stint cut p99 time per output token from 104.5 to 51.5 ms versus recomputation, yet the pooled p99 gap between successive tokens rose from 47.9 to 78.0 ms. A faster tail of long answers need not mean smoother streaming.

## What to improve

Compare 16, 64 and 256 protected tokens with identical victim estimates. Report how often a request stalls again immediately and how long unprotected streams wait.

## Connections

[PagedAttention](../vllm/index.md) can save a preempted sequence on the CPU and restore its blocks. Stint adds age-based readmission and temporary protection so that a restore yields new tokens before another eviction.
