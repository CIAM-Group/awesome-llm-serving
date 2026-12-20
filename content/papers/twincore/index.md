---
id: twincore
short_title: TwinCore
title: "TwinCore: Native-Exact Heterogeneous CPU-GPU Serving for Memory-Constrained MoE Models"
authors:
  - Can Xiao
  - Kangda Cui
  - Renpeng Zhang
  - Huage Deng
  - Bo Jiang
  - Lei Wang
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.28716
institutions: [beihang, tencent]
primary_dimension: memory
dimensions: [memory, scaling]
problems: ["Cold expert execution", "Prefix divergence across devices"]
featured: false
summary: "TwinCore reproduces a chosen GPU’s expert arithmetic on the CPU so a change in expert placement need not change the token history recognized by a GPU prefix cache."
---

## Why it matters

A cold expert may be cheaper to execute on the CPU than to transfer to a crowded GPU. Small arithmetic differences can change a greedy token. Once a history diverges, a later call to the original GPU service can miss much of a cached prefix.

## Core method

TwinCore binds its implementation to a specific GPU execution path. In [Figure 2](https://arxiv.org/pdf/2612.28716#page=4), each vector lane computes a different output channel, preserving the order in which terms are accumulated within a channel. The CPU reproduces the reference rounding and activation steps, then the GPU combines expert outputs in the original order.

The destination still needs a cache checkpoint for the matching tokens. An identical history by itself cannot create one. The authors check arithmetic agreement and usable prefix length separately.

## Contributions

One packed weight layout supports CPU execution and GPU staging. A handoff experiment distinguishes the cost of an altered history from the cost of executing a cold expert.

## Strengths and limitations

For eight chat histories from the Qwen3-Omni-30B-A3B text model on an RTX 5880 Ada and Core i9-14900K, [Table 4](https://arxiv.org/pdf/2612.28716#page=7) reports a mean 272 cached tokens for TwinCore versus 114 for conventional hybrid arithmetic on a native vLLM pool. Priming each branch with its own history gives both 272. The benefit depends on sharing a particular reference history and does not guarantee agreement across GPU kernels.

## What to improve

Vary the fraction of returns sent to an independently primed pool. Compare cache hits and first-token latency with the cost of maintaining exact arithmetic on the source.

## Connections

[vLLM](../vllm/index.md) maps reusable KV blocks to sequences. TwinCore studies an earlier decision: whether running an expert on another device changes the tokens that identify those reusable blocks.
