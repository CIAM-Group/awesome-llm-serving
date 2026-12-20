---
id: chronoserve
short_title: ChronoServe
title: "ChronoServe: High-Throughput Serving for Block-Diffusion Large Language Models"
authors:
  - Yifan Sui
  - Hao Wang
  - Ziyuan Wang
  - Kaiqiang Xu
  - Jianxun Li
  - Kai Chen
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.21600
institutions: [sjtu, stevens, tsinghua, hkust]
primary_dimension: scheduling
dimensions: [scheduling, decoding]
problems: ["Block transition overhead", "Host synchronization during denoising"]
featured: false
summary: "ChronoServe lets GPU rows advance through several prompt and denoising blocks while the host changes batch membership at longer intervals."
---

## Why it matters

A block-diffusion model may consume a known prompt block in one step but refine an output block over many steps. If the host rebuilds the batch whenever any row finishes a block, independent sequences continually interrupt each other.

## Core method

At the start of an interval the host assigns rows and lends the GPU a pool of KV pages. Each row processes one block per step. A prompt with several complete blocks can temporarily borrow empty rows, with each block attending only to its permitted history.

As blocks finish, GPU kernels claim pages and refresh row lengths in place. [Figure 7](https://arxiv.org/pdf/2612.21600#page=7) shows how unfinished denoising state survives an interval boundary. The host compacts the batch and admits waiting requests, then the GPU restores each survivor into its new row.

## Contributions

Block transitions no longer require a host scheduling pass. The engine reuses a fixed query shape even while individual histories grow at different rates.

## Strengths and limitations

For LLaDA2.0-mini on ShareGPT with four-way tensor parallelism on an A800 server and a 64-row limit, [Figure 8](https://arxiv.org/pdf/2612.21600#page=9) reports 2.99 times LMDeploy’s peak closed-loop output throughput. Prefix caching was disabled. A peak throughput test alone cannot tell how long an arrival waits for the next admission opportunity.

## What to improve

Inject prompt bursts just after interval boundaries. Compare fixed and adaptive interval lengths on high-percentile admission delay and output throughput at the same offered load.

## Connections

[Orca](../orca/index.md) returns control to the scheduler after every iteration. ChronoServe lets rows change blocks without a host decision so several denoising steps can share one admission interval.
