---
id: bucketserve
short_title: "BucketServe"
title: "BucketServe: Bucket-Based Dynamic Batching for Smart and Efficient LLM Inference Serving"
authors: ["Wanyi Zheng", "Minxian Xu", "Shengye Song", "Kejiang Ye"]
year: 2025
date: "2025-10-01"
venue: "IEEE Cybermatics"
paper_url: https://arxiv.org/pdf/2507.17120
institutions: [sustech, siat]
primary_dimension: scheduling
dimensions: [scheduling, memory]
problems: ["Batch padding", "Request length skew"]
featured: false
summary: "BucketServe groups requests by length and changes bucket boundaries as queues grow, trading padding savings against the wait for a compatible batch."
---

## Why it matters

A single long sequence can raise the padded length of an entire batch. Very narrow length ranges avoid this waste but can leave a rare request waiting alone.

## Core method

The [bucket manager](https://arxiv.org/pdf/2507.17120#page=5) counts requests on either side of a range's midpoint. A sufficiently busy bucket with most requests in its shorter half splits in two. When total demand falls below a batch threshold, the manager returns to a single range. A memory estimate constrains how many requests can run together.

## Contributions

The scheduler adapts the number of queues and batch sizes to the observed length mix instead of requiring fixed length intervals.

## Strengths and limitations

In the [offline experiment](https://arxiv.org/pdf/2507.17120#page=7) on a node with four A100 40 GB GPUs, mixed Alpaca and LongBench requests to Llama 2 13B reached 1.31× the throughput of DistServe at high load. That comparison changes the serving architecture too. It cannot isolate the value of adapting boundaries.

## What to improve

Replay the same length distribution under fixed and adaptive buckets, then insert rare long prompts. Report padding and the queue delay of that minority separately.

## Connections

[Orca](../orca/index.md) accommodates mixed lengths by separating attention within a forward pass. BucketServe changes which lengths enter that pass together.
