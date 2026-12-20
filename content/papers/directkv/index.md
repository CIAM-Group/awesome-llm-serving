---
id: directkv
short_title: DirectKV
title: "No Buffer, No Bottleneck: Efficient Zero-Copy KV Cache Offloading for Long-Context LLMs"
authors:
  - Shutian Luo
  - Haiying Shen
year: 2026
date: 2026-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi26-luo.pdf
code_url: https://github.com/shutianluo/DirectKV
institutions: [uva]
primary_dimension: memory
dimensions: [memory]
problems: ["Offload staging buffers", "Repeated host reads"]
featured: false
summary: "DirectKV streams pinned host KV tiles into a GPU attention kernel and reuses each tile across queries to limit traffic over the CPU to GPU link."
---

## Why it matters

Moving history out of GPU memory does not remove the need to read it. A staging buffer can consume much of the space saved, while repeatedly reading the same host tile can saturate even a fast link.

## Core method

In prefill, DirectKV keeps a key and value tile close to the compute units and loops over query tiles. [Algorithm 1](https://www.usenix.org/system/files/osdi26-luo.pdf#page=8) illustrates why changing the loop order reduces expensive host reads. Fusing projection and attention lets a new tile serve the current computation before it leaves the chip.

For the next decode token, [Algorithm 3](https://www.usenix.org/system/files/osdi26-luo.pdf#page=10) combines the new projections with the history read directly from pinned CPU memory. Only the new entries need appending. Zero copy here means no intermediate GPU staging buffer, not zero traffic.

## Contributions

DirectKV selects from kernels specialized for the phase and precision. Its evaluation separates the effect of tile reuse from that of fusing the kernels.

## Strengths and limitations

On a GH200 with OPT-13B and Poisson arrivals at 30 requests per second, [Figure 10](https://www.usenix.org/system/files/osdi26-luo.pdf#page=11) reports 0.75 seconds per token for DirectKV while SGLang runs out of memory. When Llama-3.1-8B and its history fit entirely on the GPU, SGLang remains faster. The result depends on both memory pressure and link bandwidth.

## What to improve

Replay fixed histories while adding controlled traffic on the host link. Measure the bandwidth at which explicit staging overtakes direct reads for different levels of query reuse.

## Connections

[Strata](../strata/index.md) copies host pages into a GPU layout that attention can reuse. DirectKV trades that resident copy for repeated access to pinned host memory.
