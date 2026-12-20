---
id: shadowprefill
short_title: "ShadowPrefill"
title: "SHADOWPREFILL: Keeping Your Next Model Warm for Per-Step Model Routing in Agentic LLM Serving"
authors:
  - Haoran Qiu
  - Rohan Mahapatra
  - Rodrigo Fonseca
  - Mark Russinovich
year: 2026
date: 2026-11-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2611.13176v1
institutions:
  - microsoft-azure-research
  - microsoft-azure
primary_dimension: scheduling
dimensions:
  - scheduling
  - memory
  - routing
problems:
  - Cold prefixes after model switches
  - Background work interference
featured: false
summary: "ShadowPrefill uses spare iterations on an unselected model to build its own cache of an agent session before a possible model switch."
---

## Why it matters

A router delegates an easy tool call to a small model. If the next step needs a larger model, that model cannot simply read the smaller one’s attention state. The agent may have to wait for its entire history to be processed again.

## Core method

The other model receives a background prefill job. [Algorithm 1](https://arxiv.org/pdf/2611.13176v1#page=5) adds no shadow tokens when normal work is queued or admission is blocked. Otherwise it fits chunks into a time allowance and available cache space, preferring sessions likely to switch.

The basic Harvest policy earns credit during decode-only iterations. The SLO-aware variant can use the smallest remaining latency margin of normal requests in a batch. Shadow blocks form a capped class that the cache evicts first.

## Contributions

The paper evaluates warming independently of the routing decision by replaying identical calls and model choices. It separates savings on switches from time saved over an entire task.

## Strengths and limitations

On a 16-H100 vLLM testbed, [Figure 11](https://arxiv.org/pdf/2611.13176v1#page=10) compares Harvest with no warming. For FusionBench with Qwen2.5-7B and Llama-3.1-70B, switch-call latency fell 33.4% and overall call latency fell 13.7%. With SWE-agent-LM-7B and Qwen2.5-72B on SWE-bench, switches were rare and total model time barely changed.

## What to improve

Replay a fixed route while deliberately degrading switch predictions. Compare Harvest and its SLO-aware variant on wasted prefill tokens, foreground deadline misses and time per task.

## Connections

[Sarathi-Serve](../sarathi-serve/index.md) spends remaining iteration capacity on waiting prompts. ShadowPrefill defers to those prompts, then uses spare time to process a speculative prefix on a different model.

ShadowPrefill extends the [Vidur](../vidur/index.md) simulator with model switching and background prefill. Operator profiles help estimate how much speculative prompt work fits alongside active requests. [Method and evidence](https://arxiv.org/pdf/2611.13176v1#page=5).
