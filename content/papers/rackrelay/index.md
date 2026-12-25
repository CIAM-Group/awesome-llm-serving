---
id: rackrelay
short_title: RackRelay
title: "RackRelay: Dynamic, High-Density Multi-LLM Serving on Rack-Scale GPUs"
authors: [Yiming Xiang, Haiyang Shi, Jiaxin Shan, Emmett Witchel, Liguang Xie]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.32713v1
institutions: [ut-austin, bytedance]
primary_dimension: scaling
dimensions: [scaling, scheduling, memory]
problems: ["Changing model popularity", "Preemption of busy engines"]
featured: false
summary: "RackRelay keeps initialized engines ready and can put a busy model to sleep or move its requests to another GPU without restarting ongoing decodes."
---

## Why it matters

An unexpected burst for one model can arrive while another still has a handful of long answers to finish. Waiting for those answers ties up GPU memory. Destroying the engine means rebuilding the runtime and repeating work when the model wakes.

## Core method

A [rack manager](https://arxiv.org/pdf/2612.32713v1#page=5) owns the weight copies. An engine leases one and can later map the weights back at the same addresses to reuse its CUDA graphs. If it must sleep, it saves unfinished decodes' KV pages in host memory and releases its GPU memory.

For a move, an initialized standby on the target GPU acquires its own lease. After the source finishes its current step, the standby copies the KV pages over NVLink. The original process relays new tokens to existing clients. Partially completed prefills restart from their prompts.

## Contributions

The [planner](https://arxiv.org/pdf/2612.32713v1#page=6) considers waking, sleeping and migrating engines together. It scores how many requests are likely to satisfy both latency targets over the next 16 seconds, accounting for transition costs and interference among models sharing a GPU.

## Strengths and limitations

Under [rotating Chutes demand](https://arxiv.org/pdf/2612.32713v1#page=8) with 32 models on eight rack GPUs, 96.16% of requests met both targets versus 87.77% with the authors' port of Prism. With 64 models these fractions fell to 70.98% and 67.48%. Each engine occupied one GPU without tensor parallelism, leaving coordinated moves of larger models untested.

## What to improve

Repeat the burst experiment with several engines migrating over shared links. Count missed streaming deadlines for displaced requests separately from first-token misses for the newly popular model.

## Connections

Like [Prism](../prism/index.md), RackRelay uses kvcached to pool GPU memory for KV pages. It [extends this approach](https://arxiv.org/pdf/2612.32713v1#page=10) beyond idle model eviction by saving active decodes before putting an engine to sleep.

[Llumnix](../llumnix/index.md) copies an individual request in stages as it runs. RackRelay freezes an engine and transfers all its decodes together, relying on a fast link and a prepared destination to keep that pause short.
