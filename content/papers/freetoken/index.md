---
id: freetoken
short_title: FreeToken
title: "FreeToken: Efficient Edge-Native MoE Serving with Bandwidth-Adaptive Execution"
authors: ["Shuo Yang", "Xiaoze Fan", "Melissa Pan", "Haocheng Xi", "Zhe Wang", "Shanlin Sun", "Kurt Keutzer", "Song Han", "Matei Zaharia", "Chenfeng Xu", "Ion Stoica"]
year: 2026
date: 2026-08-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2608.16157v1
code_url: https://github.com/FlashML-org/FreeToken
institutions: [not-listed]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Expert cache misses on small GPUs", "Prefix edits across agent turns"]
featured: false
summary: "FreeToken measures how fast a machine can move or run missing experts, then splits each decode step between GPU cache fills and CPU execution."
---

## Why it matters

A long prompt can activate nearly every expert in a layer. The next token might need only a handful. Streaming whole layers suits the prompt but wastes bandwidth during decoding. Leaving every missing expert on the CPU wastes an opportunity to cache it for the next token.

## Core method

The host holds the complete expert pool. During prefill, two buffers let the GPU run one layer while the next layer arrives over PCIe. If the buffers do not fit, FreeToken fetches experts on demand.

During decoding, the GPU checks one cache shared across layers. Copying missed experts and executing them on the CPU both consume host memory bandwidth. [Equation 4](https://arxiv.org/pdf/2608.16157v1#page=7) balances the two paths using measured rates. In the [four-miss example](https://arxiv.org/pdf/2608.16157v1#page=6), the link can carry a quarter of the host rate. One expert moves into the GPU cache while the CPU runs the other three. The engine combines their outputs before continuing.

## Contributions

The same cache slots serve both phases. As a conversation grows, the runtime can [resize the expert cache](https://arxiv.org/pdf/2608.16157v1#page=8) to make room for KV pages without reloading the host weights.

## Strengths and limitations

[Figure 4](https://arxiv.org/pdf/2608.16157v1#page=12) replays identical routing traces from four reasoning and agent workloads. At the RTX 5090 cache budget of 37% of the Qwen3.6-35B-A3B expert pool, the shared recency policy misses 16% of decode reads versus 41% for KTransformers' prefill-based placement. This isolates the placement policy. It does not measure how much time the CPU and GPU split saves on those misses.

## What to improve

Replay the same misses while a second application competes for host memory. Compare the initial bandwidth calibration with periodic recalibration and measure how often one device waits for the other.

## Connections

[SGLang](../sglang/index.md) indexes reusable KV state by token prefix. FreeToken [attaches recurrent checkpoints](https://arxiv.org/pdf/2608.16157v1#page=6) to that tree at boundaries such as tool calls. When an agent edits a tool result, recurrent layers can resume from the deepest checkpoint that still matches.
