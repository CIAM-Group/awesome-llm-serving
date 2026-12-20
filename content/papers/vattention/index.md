---
id: vattention
short_title: "vAttention"
title: "vAttention: Dynamic Memory Management for Serving LLMs without PagedAttention"
authors: ["Ramya Prabhu", "Ajay Nayak", "Jayashree Mohan", "Ramchandran Ramjee", "Ashish Panwar"]
year: 2025
date: "2025-03-01"
venue: "ASPLOS"
paper_url: https://arxiv.org/pdf/2405.04437
code_url: https://github.com/microsoft/vattention
institutions: [microsoft-research-india, iisc]
primary_dimension: memory
dimensions: [memory]
problems: ["Paged kernel complexity", "Growing KV tensors"]
featured: false
summary: "vAttention maps physical GPU memory as sequences grow while presenting contiguous virtual tensors to ordinary attention kernels."
---

## Why it matters

A request may stop after a few words or continue for thousands. Allocating the largest possible cache wastes memory, but translating block numbers inside attention kernels ties model support to the allocator.

## Core method

vAttention reserves a contiguous virtual range for the request. As decoding approaches a page boundary, a [background thread](https://arxiv.org/pdf/2405.04437#page=8) prepares physical mappings ahead of the next iteration. After completion the allocator can keep mapped pages ready for another prompt, as illustrated in the [allocation example](https://arxiv.org/pdf/2405.04437#page=6).

## Contributions

The operating system and GPU address translation machinery handle the indirection. Existing kernels can index the tensor as if it occupied a single allocation.

## Strengths and limitations

In the [prefill sweep](https://arxiv.org/pdf/2405.04437#page=10), Llama 3 8B with 16K context on two A100s reached up to 1.36× the token throughput of paged FlashInfer using the contiguous FlashInfer kernel. This measures prefill, not end-to-end latency. Small physical pages also require the paper's CUDA extensions.

## What to improve

Compare stock CUDA pages with the smaller pages under frequent short requests. Track memory left unused in partially filled pages and stalls waiting for mappings.

## Connections

[PagedAttention](../vllm/index.md) exposes its block table to attention kernels. vAttention moves that lookup beneath the tensor interface.
