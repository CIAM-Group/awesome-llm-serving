---
id: "cadence"
short_title: "Cadence"
title: "Cadence: Regulating the Speculation Externality in LLM Serving"
authors: ["Swapnil Gandhi","Christos Kozyrakis"]
year: 2026
date: "2026-12-01"
venue: "ICLR 2027"
paper_url: "https://arxiv.org/pdf/2612.04294v1"
institutions: ["stanford","nvidia"]
primary_dimension: "decoding"
dimensions: ["decoding","scheduling"]
problems: ["Shared verification latency","Slow requests in a batch"]
featured: false
summary: "Cadence tracks how much extra time each request can afford and uses the tightest allowance to limit speculative work for the batch."
---

## Why it matters

One prompt can accept an entire draft while its neighbor rejects the first token. Both wait for the same verification step, so maximizing accepted tokens across the batch can repeatedly slow the second user.

## Core method

At admission, each protected request gets a small time allowance. After verification, [Algorithm 1](https://arxiv.org/pdf/2612.04294v1#page=7) credits it for the tokens it actually produced at a reference autoregressive pace and subtracts the elapsed step time. A series of rejections drains that balance.

Before the next draft, the tightest balance limits the entire step. The controller checks profiled costs for different draft depths and total verification budgets. It allocates feasible slots by expected benefit and retains a plain decoding step as a fallback.

## Contributions

The time balance carries a bad step forward. An otherwise attractive draft can be rejected because a different request has already paid too much for earlier guesses.

## Strengths and limitations

On the high load portion of a [bursty replay](https://arxiv.org/pdf/2612.04294v1#page=11) with Qwen3-32B and EAGLE-3 on one H200, Cadence averaged 65.8 queued requests versus 183.6 for SGL-SD. The [delay allowance](https://arxiv.org/pdf/2612.04294v1#page=10) starts at admission and uses a reference at matching batch sizes. It does not bound time in that queue.

## What to improve

Keep the arrivals fixed and inject occasional verification stalls. Report how long affected requests take to recover and how often unrelated requests lose speculation opportunities.

## Connections

[Adaptive speculation](../adaptive-speculation/index.md) selects a common length from a batch size profile. Cadence can select different plans at the same batch size because it remembers which requests lost time on earlier steps.
