---
id: unifiedsparse
short_title: "UnifiedSparse"
title: "UnifiedSparse: Cross-Phase KV Pooling for Disaggregated Sparse LLM Serving"
authors:
  - Jiazhi Mi
  - Zicong Hong
  - Jian Lin
  - Ye Yang
  - Jiawei You
  - Haodong Wang
  - Yi Xiong
  - Qianli Liu
  - Yangjia Hu
  - Bochao Wang
  - Song Guo
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.15197v2
institutions:
  - hkust
  - epfl
  - usm
  - ustc
  - tencent
primary_dimension: memory
dimensions:
  - memory
  - disaggregation
  - scheduling
problems:
  - Sparse attention history retention
  - Decode memory capacity
featured: false
summary: "UnifiedSparse keeps cold KV pages on paired prefill GPUs and fetches selected tokens over NVLink so sparse decoding can retain longer histories."
---

## Why it matters

Sparse attention might read only a few tokens of an old page now and pick different tokens at the next step. Discarding the rest is unsafe, yet retaining every page on the decoder limits how many sessions it can serve.

## Core method

A prefill GPU and a decoder share an NVLink domain. The pair keeps hot pages near the decoder and parks cold ones in spare prefill memory. The scheduler tracks both persistent decode state and the space new prompts need.

A sparse selection can touch just one token in a cold page. [Section 4.4](https://arxiv.org/pdf/2612.15197v2#page=7) fetches those tokens separately and promotes a whole page only when it gets hot. Local attention can proceed while remote tokens arrive.

## Contributions

The design separates the unit of allocation from the unit of transfer. Per-layer block management lets different layers keep different hot sets without requiring a full token-level page table.

## Strengths and limitations

On filtered long-context AgentX coding turns with Mistral-Large-4 and 32 H20-3e GPUs, [Figure 10](https://arxiv.org/pdf/2612.15197v2#page=9) reports 1.70 times the peak goodput of host-backed HiSparse. Only output tokens from requests meeting the 30 s first-token and 25 ms inter-token targets count. Short requests and sub-agent calls were excluded, so the test leaves more predictable demand for prefill memory than a mixed pool might see.

## What to improve

Interleave cold short prompts with the long sessions. Measure prefill admission stalls and decode tail gaps as the memory reservation for cold pages grows.

## Connections

[DistServe](../distserve/index.md) can colocate pipeline stages so the decoder pulls a completed prompt over NVLink. UnifiedSparse keeps that link busy throughout decoding, using spare prefill memory in exchange for repeated sparse reads.
