---
id: vllm
short_title: PagedAttention
title: Efficient Memory Management for Large Language Model Serving with PagedAttention
authors:
  - Woosuk Kwon
  - Zhuohan Li
  - Siyuan Zhuang
  - Ying Sheng
  - Lianmin Zheng
  - Cody Hao Yu
  - Joseph E. Gonzalez
  - Hao Zhang
  - Ion Stoica
year: 2023
date: 2023-10-01
venue: SOSP
paper_url: https://arxiv.org/pdf/2309.06180v1
code_url: https://github.com/vllm-project/vllm
institutions:
  - uc-berkeley
  - stanford
  - independent
  - ucsd
primary_dimension: memory
dimensions:
  - memory
  - scheduling
  - decoding
problems:
  - KV cache allocation
  - Prefix sharing
  - Request preemption
featured: true
summary: The vLLM engine uses PagedAttention to read a sequence's KV cache from scattered GPU blocks, allocate space on demand and share common prefixes.
---

## Why it matters

A scheduler may have enough work to fill the GPU while much of its key and value (KV) cache memory sits idle. Reserving a contiguous range for every possible future token leaves space unavailable to other requests, especially when output lengths vary widely.

## Core method

vLLM divides a sequence into fixed-size logical blocks. A block table maps each one to a physical block in GPU memory. [Figure 6](https://arxiv.org/pdf/2309.06180v1#page=6) follows a growing sequence. When the last block fills, the allocator can take any free block. The attention kernel follows the table to read earlier tokens in order. Only the last block can have unused token slots.

When several samples branch from a prompt, their tables can point to the same physical blocks. A reference count tracks each block's users. If a sample needs to append to a partially filled shared block, [copy-on-write](https://arxiv.org/pdf/2309.06180v1#page=7) gives it a private copy. Under memory pressure, vLLM can preempt a sequence group and later restore its state from CPU memory or recompute it.

## Contributions

- Connects the cache allocator, attention kernel and scheduler through a common block table.
- Supports sharing across parallel samples, beam candidates and predefined shared prompts.

## Strengths and limitations

On [ShareGPT traces](https://arxiv.org/pdf/2309.06180v1#page=11) with single-sequence generation, vLLM sustained 1.7 to 2.7 times the request rate of the authors' Orca reimplementation with perfect length information at similar normalized latency. The [kernel study](https://arxiv.org/pdf/2309.06180v1#page=12) found that paged attention itself took 20% to 26% longer than FasterTransformer's attention kernel. The system benefits when improved memory use enables larger batches.

## What to improve

Vary block size under short and long workloads. Record wasted slots, preemption frequency and token latency alongside throughput to locate the point where smaller blocks stop helping.

## Connections

[Orca](../orca/index.md) makes batch membership flexible. Paging changes how many sequences fit. [Sarathi-Serve](../sarathi-serve/index.md) builds on vLLM and controls prompt work within those batches.
