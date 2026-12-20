---
id: cokv
short_title: CoKV
title: "CoKV: Accelerating Multi-Agent Serving with KV Page Ownership"
authors:
  - Zezhou Wang
  - Chenxingyu Zhao
  - Xiangyu Gao
  - Arvind Krishnamurthy
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.23532
institutions: [washington]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Duplicate agent prefixes", "Uneven host transfer load"]
featured: false
summary: "CoKV assigns each persistent KV page one owner so a request can run on a lightly loaded GPU while several owners restore its prefix in parallel."
---

## Why it matters

Sibling agents often read the same long prompt before adding different instructions. Keeping them on one worker preserves the prefix but overloads its link to host memory. Sending them elsewhere can fill multiple caches with identical pages.

## Core method

The controller dispatches a request according to outstanding attention work. A shared directory identifies the matching pages and their owners. Each owner brings its part of the prefix into GPU memory and pushes it across the GPU interconnect to the executing rank.

The executor gathers the pages, computes the missing suffix and makes new pages available to their owners. The [request walkthrough](https://arxiv.org/pdf/2612.23532#page=5) distinguishes the temporary compute buffer from the persistent cache. The next turn can use a different executor.

## Contributions

Ownership separates where a page persists from where attention runs. The evaluation holds routing fixed to test the effect of ownership, then changes routing to measure the additional benefit of load balancing.

## Strengths and limitations

With GLM-5.3 prefill on eight B200 GPUs and 192 concurrent TraceLab sessions, [Section 5.1](https://arxiv.org/pdf/2612.23532#page=8) reports 45.1% lower 95th-percentile time to first token than SGLang HiCache when both use sticky routing. The client emulates decoding at 100 tokens per second, so the test does not capture interference from live decode traffic.

## What to improve

Run real decodes on the same GPUs and vary the number of sibling agents per parent. Measure both first-token tails and parent completion time as interconnect contention rises.

## Connections

[SGLang](../sglang/index.md) finds reusable prefixes through a radix tree. CoKV makes a hit usable on another rank by locating the page owners and gathering their contributions at the executor.

[Agentix](../agentix/index.md) favors local state for long calls in a program. CoKV separates page ownership from computation so the worker with less attention work can run a continuation using remote pages. [Method and evidence](https://arxiv.org/pdf/2612.23532#page=11).
