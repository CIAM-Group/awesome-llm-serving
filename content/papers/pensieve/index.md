---
id: pensieve
short_title: "Pensieve"
title: "Stateful Large Language Model Serving with Pensieve"
authors: ["Lingfan Yu", "Jinkun Lin", "Jinyang Li"]
year: 2025
date: "2025-03-01"
venue: "EuroSys"
paper_url: https://arxiv.org/pdf/2312.05516
institutions: [nyu]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Multi-turn prefill", "Noncontiguous history"]
featured: false
summary: "Pensieve retains conversation state across turns and processes a new message in parallel against history stored in scattered GPU blocks."
---

## Why it matters

When a user returns to a chat, many tokens are old but the new message can also contain hundreds of words. Sending that message through a single-token decode kernel one word at a time sacrifices parallelism.

## Core method

Pensieve keeps past keys and values in GPU and host memory. When a conversation resumes it restores available history and computes missing state. [Figure 6](https://arxiv.org/pdf/2312.05516#page=5) shows several new query tokens reading scattered blocks of old state. The [kernel implementation](https://arxiv.org/pdf/2312.05516#page=8) extends PyTorch's fused multi-token attention and masks later tokens within the new message.

## Contributions

A returning request can prefill the new turn while another request decodes, without first packing each history into a contiguous tensor.

## Strengths and limitations

With OPT-13B on one A100 and ShareGPT conversations, [Figure 10](https://arxiv.org/pdf/2312.05516#page=10) reports 1.36× the throughput of vLLM at 120 ms of normalized latency per token. The advantage shrinks on UltraChat, where fewer turns create fewer opportunities to avoid replay.

## What to improve

Keep the conversation texts fixed and increase the time between turns. Compare GPU-only and two-tier caching on bytes restored, recomputed tokens and first-token latency.

## Connections

[PagedAttention](../vllm/index.md) demonstrates single-token generation over noncontiguous history. Pensieve applies that memory layout to multi-token inputs arriving after a pause.
