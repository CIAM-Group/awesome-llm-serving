---
id: "starinfer"
short_title: "StarInfer"
title: "StarInfer: Pooling Memory at Rack Scale for Inference in Large Scale-Up Domains"
authors: ["Ziming Mao","Zhongjie Chen","Jiaxiang Yu","William X. Zheng","Yifan Qiao","Yang Zhou","Scott Shenker","Ion Stoica"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.35240v1"
institutions: ["uc-berkeley","uc-davis","microsoft-research","icsi"]
primary_dimension: "memory"
dimensions: ["memory","scheduling","disaggregation"]
problems: ["Replicated weights","Competing cache and layer transfers"]
featured: false
summary: "StarInfer frees space for cached prefixes by fetching some model layers from peer GPUs, then schedules those fetches around urgent transfers."
---

## Why it matters

A request can miss its local cache even when the next GPU has the entire prompt. Much of the space that could hold that prompt is taken by identical copies of model weights.

## Core method

StarInfer tracks cached pages across replicas. A worker can fetch an existing prefix from a peer and compute only the suffix. It can also [leave layers on a peer](https://arxiv.org/pdf/2612.35240v1#page=8) and fetch them into rotating buffers as earlier layers execute.

Those copies can interfere. [Figure 9](https://arxiv.org/pdf/2612.35240v1#page=6) shows a weight transfer blocking a KV handoff. Splitting the weight transfer into chunks lets a more urgent copy go first. A layer must arrive before execution, while a completed prompt must reach the decoder before its next available step.

## Contributions

The system connects two memory decisions. Removing resident layers makes more cache hits possible, but those hits shorten prefill and leave less computation to hide the next layer fetch.

## Strengths and limitations

In the [Mooncake trace experiment](https://arxiv.org/pdf/2612.35240v1#page=11) with DeepSeek-V3.2 on 16 GB200 GPUs, StarInfer sustained about 1.7 times the throughput of vLLM with Mooncake at the same hit ratio. More hits came from local or peer GPU memory. The benefit largely disappears when the baseline already keeps the working set in GPU memory.

## What to improve

Hold prefix reuse constant and inject unrelated traffic on the same links. Measure when keeping another local layer saves more time than keeping its equivalent in KV pages.

## Connections

[Mooncake](../mooncake/index.md) pools reusable KV state across workers. StarInfer extends the pooling decision to model layers within a rack, so a layer fetch and a prefix hit can compete for the same link.

[CoordFlow](../coordflow/index.md) breaks host copies into gaps between PCIe collectives. StarInfer chunks layer fetches between peer GPUs so a prompt handoff with an earlier deadline can proceed.
