---
id: "moeweaver"
short_title: "MoEWeaver"
title: "MoEWeaver: Efficient and Accurate MoE Inference on Resource-Constrained Devices"
authors: ["Xiangwen Zhuge","Helei Liu","Shen Xu","Yingkun Hu","Zheng Yang","Qiang Ma"]
year: 2026
date: "2026-08-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.13719v1"
institutions: ["tsinghua"]
primary_dimension: "scheduling"
dimensions: ["scheduling","scaling"]
problems: ["Expert parameter footprint","CPU to GPU return traffic"]
featured: false
summary: "MoEWeaver shares weights across similar experts and lets the CPU return a compact intermediate representation when the GPU holds the second factor."
---

## Why it matters

A GPU short of memory can ask the CPU to run a missing expert. Returning the full result for every routed token can then make the interconnect the bottleneck.

## Core method

[Figure 5](https://arxiv.org/pdf/2612.13719v1#page=5) aligns similar experts, extracts a shared base and approximates the remaining differences with two low rank factors. Importance and available memory guide the rank and initial placement of each difference.

For a [split projection](https://arxiv.org/pdf/2612.13719v1#page=6), the CPU applies the first factor. Only that narrow result crosses the link, and the GPU applies the second factor locally. Running both factors on one device is also possible. The scheduler groups work at projection boundaries so synchronization need not happen separately for every expert.

## Contributions

Changing the representation introduces a placement choice inside a projection. It can save bandwidth when the intermediate rank is small relative to the full output width.

## Strengths and limitations

The [throughput sweep](https://arxiv.org/pdf/2612.13719v1#page=8) on an RTX 4090 and Core i9-10980XE shows gains over full expert offloading. Compression has a cost. For Mixtral 8x7B, [Table I](https://arxiv.org/pdf/2612.13719v1#page=9) reports WikiText2 perplexity of 8.72 versus 3.98 at full precision. A serving comparison needs a quality requirement as well as a memory limit.

## What to improve

At equal perplexity, sweep PCIe bandwidth and batch size to isolate when transferring the intermediate beats returning a complete CPU result.

## Connections

[FreeToken](../freetoken/index.md) handles a missing expert by moving weights to the GPU or executing that expert on the CPU. MoEWeaver can split the projection itself and transfer a shorter intermediate, at the cost of approximating expert weights.
