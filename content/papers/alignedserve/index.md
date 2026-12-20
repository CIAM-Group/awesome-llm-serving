---
id: alignedserve
short_title: "AlignedServe"
title: "AlignedServe: Orchestrating Prefix-aware Batching to Build a High-throughput and Computing-efficient LLM Serving System"
authors:
  - Fengyao Bai
  - Hongbin Zhang
  - Zhitao Chen
  - Jiangsu Du
  - Zhiguang Chen
  - Yutong Lu
year: 2026
date: 2026-02-01
venue: SIGMOD
paper_url: https://arxiv.org/pdf/2605.23389v1
institutions:
  - sysu
primary_dimension: scheduling
dimensions:
  - scheduling
  - memory
problems:
  - Unequal attention work in a decode batch
  - KV staging delays
featured: false
summary: "AlignedServe groups active requests by similar KV lengths and stages candidate histories on prefill GPUs to shorten the wait for the slowest decode rows."
---

## Why it matters

One request may be attending over thousands more tokens than its neighbors. Although every row produces just one token, those neighbors can sit idle before the next iteration begins.

## Core method

AlignedServe indexes active requests by the length of their accumulated history. Its [density search](https://arxiv.org/pdf/2605.23389v1#page=13) starts in a crowded length range and widens the range if too few requests fit together. A batch must meet both a minimum request count and a KV block budget. The actual prefix text can be unrelated.

Host memory holds a larger set of candidates than the decoder can accommodate. A [prefill GPU](https://arxiv.org/pdf/2605.23389v1#page=15) stages candidates for the decoder so a batch change can use NVLink instead of waiting for every transfer from host memory.

## Contributions

The scheduler treats imbalance inside a decode iteration as distinct from idle time between batches. Staging on another GPU makes it practical to choose among more histories.

## Strengths and limitations

On an eight-H100 server running OPT-2.7B with 95% short synthetic requests, [Section 4.2](https://arxiv.org/pdf/2605.23389v1#page=18) reports 1.32 times the decoding throughput of vLLM and 1.35 times that of DistServe. With few requests in a length range, filling the batch can require including less similar neighbors.

## What to improve

Reduce the number of concurrent requests while keeping the length mix fixed. Compare density search and arrival order on decode throughput and the longest wait for a rare long request.

## Connections

[Orca](../orca/index.md) admits requests in arrival order and separates attention over different histories. AlignedServe changes which histories run together to reduce disparities in attention time, at the cost of staging more candidates.

AlignedServe builds on [DistServe](../distserve/index.md) but places completed prompts in a holding pool. The decoder can request groups with similar histories instead of taking each request immediately. [Method and evidence](https://arxiv.org/pdf/2605.23389v1#page=16).
