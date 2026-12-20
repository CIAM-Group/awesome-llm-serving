---
id: interlace
short_title: Interlace
title: "Interlace: Reclaiming Host KV Cache for LLM Agent Workflows"
authors:
  - Hailiang Zhao
  - Wenzhuo Qian
  - Yufei Wang
  - Xinkui Zhao
  - Xin Du
  - Jianwei Yin
  - Shuiguang Deng
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.20381
institutions: [zju]
primary_dimension: memory
dimensions: [memory]
problems: ["Retaining abandoned workflow state", "Cache misses after tool waits"]
featured: false
summary: "Interlace uses workflow completion to release host KV pages once no other owner or unfinished transfer still needs them."
---

## Why it matters

A paused agent awaiting a tool result may be the least recent cache user. A just-finished workflow may be the most recent. Evicting by recency can discard the history that will soon return and retain the one that never will.

## Core method

The application supplies a workflow identity. The engine publishes whole initial-history pages in pinned host memory. On a return, the connector checks how much of that prefix is already on the device and restores only missing pages.

[Figure 2](https://arxiv.org/pdf/2612.20381#page=4) follows ownership through a pause and a completion. An explicit end event removes the workflow’s claim. A shared chunk survives while another workflow needs it, and a copy already in flight must finish before the slot can be reused.

## Contributions

The runtime supplies information that a cache cannot infer from the last access. The authors also port the retirement rule to LMCache to test its effect without replacing the transfer path.

## Strengths and limitations

On one C550 running BF16 Qwen3-8B with 12.58 GiB of device KV and 16 GiB of host KV, [Table II](https://arxiv.org/pdf/2612.20381#page=8) reports 48 of 48 workflows on time with retirement versus 4 of 48 on stock LMCache. The replay alternated private 1K and 32K histories every four seconds. If all active histories already fit on the GPU, this host policy has little opportunity to help.

## What to improve

Delay or drop completion events in a workload with shared histories. Compare recency, explicit retirement and a timeout fallback on retained bytes and timely completions after retries.

## Connections

[SYMPHONY](../symphony/index.md) uses a session hint to anticipate a return. Interlace uses a definitive end event to identify what can be released, preserving space for workflows that could still return.

Interlace uses 76 tool waits from 38 [TraceLab](../tracelab/index.md) sessions in a separate workload with fixed tool tasks. This isolates how long an inactive workflow needs its cache before its next call. [Method and evidence](https://arxiv.org/pdf/2612.20381#page=9).
