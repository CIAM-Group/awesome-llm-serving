---
id: rampmeter
short_title: RampMeter
title: "Understanding and Preventing KV Capacity Driven Metastability in Agentic LLM Serving"
authors:
  - Euijun Chung
  - Jae Hyung Ju
  - Junhyeok Park
  - Moinuddin Qureshi
  - Hyesoon Kim
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.38927v1
institutions: [georgia-tech]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Persistent slowdown after traffic bursts", "Eviction of reusable agent prefixes"]
featured: false
summary: "RampMeter delays the first call of a new session when existing sessions are likely to need the remaining KV capacity."
---

## Why it matters

A burst of new agents can slow the server even after arrivals return to normal. Evicted histories have to be computed again. That keeps sessions open longer, leaving more histories competing for the same cache and causing further evictions.

## Core method

The server can have a full cache both before and after a collapse. Instead of counting occupied bytes, [Equation 1](https://arxiv.org/pdf/2612.38927v1#page=8) estimates how much state each session will need from its longest observed prompt and expected growth. Running and queued sessions count in full. An idle session counts in proportion to its chance of returning within 24 hours given its idle time.

If a new session would push that sum past the combined GPU and host budget, [RampMeter](https://arxiv.org/pdf/2612.38927v1#page=9) queues its first call and rechecks at each scheduling step. Calls from admitted sessions bypass the gate so they can finish and release pressure.

## Contributions

The authors distinguish a queue that drains slowly from a server that keeps losing capacity to redundant prefill. Their controller acts before the cache hit rate falls, using session profiles from separate trace days.

## Strengths and limitations

In an Azure Copilot replay with Qwen3-30B-A3B on one H200, a twenty-minute burst left unguarded vLLM meeting no first-token deadlines for the rest of the run. With RampMeter, attainment returned to about 90% after the burst in [Figure 18](https://arxiv.org/pdf/2612.38927v1#page=10). The target was five times the unloaded time to first token. New sessions arriving during the burst waited a median of 2,795 seconds in the [single-seed hardware run](https://arxiv.org/pdf/2612.38927v1#page=16).

## What to improve

Cap the wait for a first call. Report the fraction of new sessions that abandon the queue alongside the recovery time for ongoing sessions.

## Connections

[Mooncake](../mooncake/index.md) rejects a request if predicted first-token or decoding latency exceeds its target. RampMeter instead delays new sessions to keep enough space for returning agents, protecting later calls at the expense of new arrivals.
