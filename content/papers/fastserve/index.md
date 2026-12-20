---
id: fastserve
short_title: FastServe
title: "FastServe: Iteration-Level Preemptive Scheduling for Large Language Model Inference"
authors:
  - Bingyang Wu
  - Yinmin Zhong
  - Zili Zhang
  - Shengyu Liu
  - Fangyue Liu
  - Yuanhang Sun
  - Gang Huang
  - Xuanzhe Liu
  - Xin Jin
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-wu-bingyang.pdf
code_url: https://github.com/LLMServe/FastServe
institutions: [pku]
primary_dimension: scheduling
dimensions: [scheduling, memory]
problems: ["Long prompts blocking short jobs", "Preemption overhead"]
featured: false
summary: "FastServe uses predicted prefill time to choose an initial priority queue and moves suspended KV state ahead of demand."
---

## Why it matters

A new request may need only a few tokens but arrive behind several long generations. Giving every new job the same short time slice creates a second problem: a long prompt may need more than that slice just to finish prefill.

## Core method

FastServe profiles iteration time for a given model and GPU. [Figure 6](https://www.usenix.org/system/files/nsdi26-wu-bingyang.pdf#page=6) shows how an incoming job skips directly to the highest priority queue whose time slice can cover its prefill. Subsequent iterations consume its budget. An unfinished job can move down the queues, while prolonged waiting earns a promotion.

At an iteration boundary the scheduler can pause a running sequence. It anticipates which states will be needed soon, moving idle KV tensors to the host and bringing others back while the GPU works on a different batch.

## Contributions

The initial queue uses information available before generation, while the feedback policy handles the unknown output length. [Figure 9](https://www.usenix.org/system/files/nsdi26-wu-bingyang.pdf#page=8) shows where proactive swapping can hide transfer time.

## Strengths and limitations

For OPT-13B on A100 hardware with ShareGPT requests and batch size 64, the authors report up to 1.29 times the throughput of FastServe with first-come, first-served scheduling in the [large-batch test](https://www.usenix.org/system/files/nsdi26-wu-bingyang.pdf#page=12). This comparison isolates scheduling more closely than a change of engine. It does not bound the longest pause a streaming user can see.

## What to improve

Keep the arrival trace fixed and vary the promotion interval. Report the worst token gaps for long jobs alongside the completion time of short jobs.

## Connections

[Orca](../orca/index.md) revisits batch membership each iteration. FastServe uses the same boundary to suspend an unfinished job in favor of a higher priority arrival.
