---
id: lmetric
short_title: LMetric
title: "Simple Is Better: Multiplication May Be All You Need for LLM Request Scheduling"
authors:
  - Dingyan Zhang
  - Jinbo Han
  - Kaixi Zhang
  - Xingda Wei
  - Sijie Shen
  - Chenguang Fang
  - Wenyuan Yu
  - Jingren Zhou
  - Rong Chen
year: 2026
date: 2026-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi26-zhang-dingyan.pdf
code_url: https://github.com/blitz-serving/blitz-router
institutions:
  - sjtu
  - alibaba
primary_dimension: routing
dimensions:
  - routing
  - scheduling
  - memory
problems:
  - Prefix-aware request routing
  - Replica load balancing
featured: true
summary: LMetric routes requests by multiplying outstanding prefill work by batch size and detects when a popular prefix would overload its owners.
---

## Why it matters

A replica with a matching prefix saves prefill work. Sending every follow-up there can make the next token slow for everyone already decoding on it. How should a router value a cache hit when replicas are unevenly loaded?

## Core method

The router tracks per-instance counters through response headers. For each possible destination, it adds the incoming prompt's uncached tokens to queued prefill work. It multiplies that total by the batch size after counting the arriving request and picks the smallest product. [Figure 17 and Section 5.1](https://www.usenix.org/system/files/osdi26-zhang-dingyan.pdf#page=9) explain why a hit ratio alone misses work already in the queue.

A burst sharing one long prefix can make the first factor tiny on a few replicas. The paper analyzes this failure and proposes a safeguard. A detector compares the share of arrivals with that prefix to the share of replicas caching it. If demand exceeds coverage, it checks whether the same group keeps winning on successive requests before excluding those destinations.

## Contributions

- A common Rust router lets the authors compare policies while controlling for differences in implementation speed.
- The product rule removes the workload-specific weight used to combine cache reuse and load in a linear score.
- A production trace exposes a case where concentrated prefix reuse defeats the rule.

## Strengths and limitations

In a [Bailian canary deployment](https://www.usenix.org/system/files/osdi26-zhang-dingyan.pdf#page=14) serving Qwen3.5-27B at matched request rates per GPU, mean time to first token fell by 39% and mean time per output token by 51% against the previous router. This was a one-day comparison. The paper targets homogeneous replicas that each run both prefill and decode. In the ToolAgent rate sweep, mean time to first token was 10% higher than with llm-d even as time per output token fell by 30%.

## What to improve

Replay bursts with different prefix popularity and telemetry delays. Measure how often the safeguard blocks a useful cache hit and how quickly tail latency recovers.

## Connections

[AIBrix](../aibrix/index.md) exposes gateway policies for prefix reuse and load. [Section 4.5](https://www.usenix.org/system/files/osdi26-zhang-dingyan.pdf#page=7) illustrates one AIBrix policy that switches to load balancing when batch sizes diverge. LMetric uses both quantities in every score, with a separate check for hotspots.
