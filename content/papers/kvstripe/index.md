---
id: kvstripe
short_title: KVStripe
title: "KVStripe: Load-Balanced Execution of Decode Attention in LLM Serving"
authors:
  - Hailiang Zhao
  - Xianliang Chen
  - Zenong Ye
  - Qianchen Ding
  - Peng Chen
  - Xinkui Zhao
  - Wenguan Wang
  - Jianwei Yin
  - Shuiguang Deng
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.20395
institutions: [zju]
primary_dimension: scheduling
dimensions: [scheduling, memory]
problems: ["Uneven attention histories", "Partial result merge overhead"]
featured: false
summary: "KVStripe divides a decode batch’s history reads into page ranges under a shared task budget and reuses the assignment across layers."
---

## Why it matters

Two requests may each generate one token while one reads thousands more KV pages than the other. Assigning both the same number of attention tasks can leave the shorter request waiting for an expensive range on the longer one.

## Core method

On the H20 and C550 paths, [Algorithm 1](https://arxiv.org/pdf/2612.20395#page=4) searches for the smallest common limit on pages per range that fits the available task slots and per-row cap. Longer histories receive more slots. In the [worked example](https://arxiv.org/pdf/2612.20395#page=5), a limit of 15 pages needs 13 slots, while 16 pages needs only 10 and fits a budget of 12.

Each range writes a partial result and a normalization term. The merge reads only that request’s live slots and writes to the expected output layout. The worker keeps the same range map for subsequent layers in this step.

## Contributions

KVStripe changes the distribution of attention work without reordering the requests or moving the underlying KV pages. The evaluation separates the effects of range assignment and output layout.

## Strengths and limitations

For BF16 Qwen3-8B with four-way tensor parallelism on C550, [Table II](https://arxiv.org/pdf/2612.20395#page=8) reports 11.94% and 12.11% higher goodput than vLLM with FlashAttention in the two orders of the long Bailian coding replay. The targets were one second to first token and 40 ms per output token. Relaxing the second limit to 80 ms reduced both gains to about 2%.

## What to improve

Hold total history pages constant while increasing the length skew across requests. Compare the common page limit with equal splits on merge time and the number of requests meeting both deadlines.

## Connections

[PagedAttention](../vllm/index.md) tells the kernel where a request’s KV blocks reside. KVStripe keeps that mapping and decides how many parallel tasks should read those blocks in the current step.
