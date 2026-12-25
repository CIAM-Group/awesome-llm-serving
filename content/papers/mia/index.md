---
id: mia
short_title: MIA
title: "Model as Inference Advisor: Leveraging LLM Semantics for Agentic KV Cache Scheduling"
authors:
  - Zewen Huang
  - Xiangwen Zhuge
  - Yingkun Hu
  - Zheng Yang
  - Yunhao Liu
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.33167v1
institutions: [tsinghua]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Tool return uncertainty", "Late cache restoration"]
featured: false
summary: "MIA uses a model's description of a tool call and past timing errors to decide when to move an idle agent's cache."
---

## Why it matters

A file check and a full build can both appear to the server as a shell call. Offloading the first session may leave the agent waiting for its cache. Keeping the second one on the GPU can displace the histories of agents that return sooner.

## Core method

The runtime starts with the timing history of the tools involved. In the [evaluated implementation](https://arxiv.org/pdf/2612.33167v1#page=12), if a call is still running after three seconds, the same model gets a separate request to describe the operation, its scope and execution mode, and a plausible return window.

The controller corrects the window using errors on past calls, blends that forecast with the tool history and [conditions on the time already spent waiting](https://arxiv.org/pdf/2612.33167v1#page=6). It can offload a prefix whose owner is unlikely to return soon. Before fetching it back, the controller rechecks which pages are missing and whose cache a transfer would displace.

## Contributions

The model supplies timing evidence without issuing memory commands. The runtime can still use its statistical forecast while waiting for the hint or if the hint is invalid.

## Strengths and limitations

In a Terminal40 replay at 0.030 jobs per second with Qwen3.5-9B on one A100, [Table 2](https://arxiv.org/pdf/2612.33167v1#page=9) reports 5.971 seconds to first token on average, versus 6.359 without hints and 6.895 for vLLM with Mooncake storage. This includes the extra model work. The replay fixes tool waits and generated answers, so it cannot show how live agents would change their behavior.

## What to improve

Change the build machine's speed halfway through a run. Measure how quickly the timing estimates recover and how many prefetched bytes leave the GPU before reuse.

## Connections

[SYMPHONY](../symphony/index.md) uses a profiled agent graph to signal which agents may run next. MIA spends extra inference work to estimate when the current session will return, even when successive calls use the same tool.
