---
id: "muxserve"
short_title: "MuxServe"
title: "MuxServe: Flexible Spatial-Temporal Multiplexing for Multiple LLM Serving"
authors: ["Jiangfei Duan","Runyu Lu","Haojie Duanmu","Xiuhong Li","Xingcheng Zhang","Dahua Lin","Ion Stoica","Hao Zhang"]
year: 2024
date: "2024-07-01"
venue: "ICML"
paper_url: "https://arxiv.org/pdf/2404.02015"
code_url: "https://github.com/hao-ai-lab/MuxServe"
institutions: ["cuhk","shanghai-ai-lab","hust","sjtu","pku","uc-berkeley","ucsd"]
primary_dimension: "scheduling"
dimensions: ["scheduling","scaling","memory"]
problems: ["Multi-model placement","Interleaved batching"]
featured: false
summary: "MuxServe places models together and schedules prefill and decode work across their shared GPU resources."
---

## Why it matters

A busy model can queue requests while a neighboring GPU holds an infrequently used model. Moving both models onto one device helps only if they can share memory and execution time without blocking one another.

## Core method

[Algorithms 1 and 2](https://arxiv.org/pdf/2404.02015#page=4) screen tensor parallel layouts and compute allocations for each model. A greedy placement step packs models into groups of devices using the expected traffic mix. The runtime shares a pool of token blocks rather than carving out a fixed KV allocation for every model.

[Algorithm 3](https://arxiv.org/pdf/2404.02015#page=5) picks a waiting prefill in round robin order. If it cannot start, the scheduler holds back new decode jobs until resources free up. Otherwise it admits decoding work that fits the block quotas. Separate processes can run different phases together while using one copy of each model's weights.

## Contributions

The placement search determines who can share devices. Adaptive batching decides which parts of those models run together as demand changes.

## Strengths and limitations

In the [32 GPU scaling experiment](https://arxiv.org/pdf/2404.02015#page=8), where the busiest fifth of models receive half the traffic, throughput rises by up to 1.38 times versus spatial partitioning and 1.46 times versus time sharing. The placement depends on estimated popularity. A reversal in popularity after placement is a different test.

## What to improve

Swap the two busiest models with infrequent ones halfway through a replay. Compare the cost of moving weights with the cost of leaving the original groups in place.

## Connections

[Orca](../orca/index.md) changes the requests in a batch after an iteration. MuxServe must also decide which model gets resources for its next batch. [Weaver](../weaver/index.md) can move attention work without moving the whole model.
