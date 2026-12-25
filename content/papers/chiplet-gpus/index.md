---
id: chiplet-gpus
short_title: Chiplet GPUs
title: "Characterizing and Optimizing LLM Serving on Chiplet GPUs"
authors: [Chihan Cui, Yang Zhou, Ming Liu]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.39729v1
institutions: [uw-madison, uc-davis]
primary_dimension: disaggregation
dimensions: [disaggregation, memory]
problems: ["KV transfer interference", "Uneven GPU link contention"]
featured: false
summary: "A vLLM connector lets the decoder reserve KV slots but asks the prefill GPU to push the data through queues that do not share a hardware pipe with compute."
---

## Why it matters

Two links can deliver nearly identical bandwidth while slowing attention by different amounts. On AMD MI300X, responses to remote reads compete with local memory traffic inside an I/O die. The physical port a transfer uses matters even when the GPUs appear equally well connected.

## Core method

The decoder reserves space for the next prompt and returns offsets and memory handles. Instead of fetching the keys and values itself, it lets the prefill worker write them directly using a DMA engine. [Section 4.1](https://arxiv.org/pdf/2612.39729v1#page=8) explains why changing which GPU initiates the copy changes the pressure on the serving GPU.

At startup, [Algorithm 1](https://arxiv.org/pdf/2612.39729v1#page=9) probes where streams run and keeps transfer queues off the pipes that issue compute work. Each peer uses an ordered stream. A single completion event after the last layer tells the receiver when the request is ready.

## Contributions

The authors vary transfer direction, queue placement and physical port assignment separately. A swap of two decoder ranks tests whether changing the physical route alone can reduce stalls without touching the attention kernel.

## Strengths and limitations

With Qwen3-235B on eight MI300X GPUs, 8K prompts and 64 output tokens, [Table 2](https://arxiv.org/pdf/2612.39729v1#page=11) reports p95 time per output token of 40.52 ms with the original pull configuration and 18.57 ms with all three changes. Throughput barely changed. The same push placement without queue coordination crashed in this test. The port preferences are specific to the tested hardware.

## What to improve

Repeat the queue and port tests with traffic crossing a network adapter. Measure how much of the delay still comes from local memory contention when the network link limits transfer speed.

## Connections

[DistServe](../distserve/index.md) lets the decoder pull a completed prompt when it has space, leaving the prefill GPU to buffer bursts. The chiplet implementation keeps the decoder in charge of allocating space but transfers responsibility for moving the bytes to the sender.
