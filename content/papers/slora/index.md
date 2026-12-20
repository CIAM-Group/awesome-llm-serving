---
id: "slora"
short_title: "S-LoRA"
title: "S-LoRA: Serving Thousands of Concurrent LoRA Adapters"
authors: ["Ying Sheng","Shiyi Cao","Dacheng Li","Coleman Hooper","Nicholas Lee","Shuo Yang","Christopher Chou","Banghua Zhu","Lianmin Zheng","Kurt Keutzer","Joseph E. Gonzalez","Ion Stoica"]
year: 2024
date: "2024-05-01"
venue: "MLSys"
paper_url: "https://arxiv.org/pdf/2311.03285"
code_url: "https://github.com/S-LoRA/S-LoRA"
institutions: ["uc-berkeley","stanford","sjtu"]
primary_dimension: "memory"
dimensions: ["memory","scheduling","scaling"]
problems: ["Adapter residency","KV fragmentation"]
featured: false
summary: "S-LoRA pages adapter weights and KV state through one memory pool so the two can trade capacity as requests change."
---

## Why it matters

A request may need little history but a large adapter. A different request may need thousands of cached tokens and a small adapter. Two fixed memory partitions can leave one request waiting despite enough free space in total.

## Core method

Adapters wait in host memory until needed. [Unified Paging](https://arxiv.org/pdf/2311.03285#page=5) uses the model hidden dimension as the page size in elements. An adapter matrix occupies a number of pages determined by rank. A request acquires cache pages as it grows. Both draw from the same pool, so the memory freed by a completed sequence can admit a different adapter.

The runtime supplies page locations to custom kernels that process several adapter ranks in a batch. The tensor parallel design [partitions the adapter operations](https://arxiv.org/pdf/2311.03285#page=6) alongside the base projections to limit extra communication.

## Contributions

S-LoRA ties admission of adapter weights to the same physical memory budget as live tokens. Its kernels can consume that layout without first packing every adapter into a contiguous buffer.

## Strengths and limitations

[Figure 5](https://arxiv.org/pdf/2311.03285#page=8) compares the system against variants without the unified pool or with ordinary batched matrix multiplication. Both variants lose throughput as the adapter population grows. Pooling reduces fragmentation but cannot remove transfers when the active adapter set exceeds device memory.

## What to improve

Keep total requested adapter bytes constant and change how often the active set rotates. Report cache evictions and first token latency separately.

## Connections

[PagedAttention](../vllm/index.md) maps a sequence onto noncontiguous blocks. S-LoRA generalizes that mapping to let adapter weights compete for the same pool. The [related work discussion](https://arxiv.org/pdf/2311.03285#page=10) calls [Punica](../punica/index.md) concurrent work and credits its earlier kernels. One S-LoRA implementation modifies them to support scattered pages and different ranks within a batch.
