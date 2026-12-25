---
id: coolfill
short_title: CoolFill
title: "Harvest Early, Cool Late: Thermal-Aware LLM Co-Serving for Tool-Calling Agents on Fanless Devices"
authors: ["Difan Tan", "Hua Wang", "Changlin Wan", "Ke Zhou"]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.28004v1
institutions: [hust]
primary_dimension: scheduling
dimensions: [scheduling, evaluation]
problems: ["Thermal throttling after a tool call", "Background job delay"]
featured: false
summary: "CoolFill runs background jobs while a tool is busy, then reserves a cooling pause near its predicted return so the agent can process the result faster."
---

## Why it matters

While a coding agent waits for a test suite, its GPU can summarize documents. On a fanless laptop the heat from those summaries can slow the next foreground prompt even after the GPU is free. A pause at the start of the wait helps little if later work heats the chip again.

## Core method

CoolFill uses command structure and prior waits to estimate how soon an unfinished call will return. It times the same chunk of each sufficiently long background prompt to detect slowing without reading GPU clocks. The estimated benefit of cooling decreases as the GPU idles.

At each chunk boundary, [Algorithm 1](https://arxiv.org/pdf/2612.28004v1#page=4) weighs a pause against the cost of delaying queued jobs. It credits faster foreground prefill only if the tool returns during the pause. Otherwise, resuming background work could erase the benefit. When the tool returns, at most one running chunk or decode step must finish.

## Contributions

[Figure 3](https://arxiv.org/pdf/2612.28004v1#page=3) separates the effects of pause length and placement. The scheduler uses short guards to avoid blocking the handoff and longer pauses to protect the prefill that follows.

## Strengths and limitations

In [Table I](https://arxiv.org/pdf/2612.28004v1#page=5), the authors replayed 33 tool returns alongside 24 summaries on a fanless M4 MacBook Air with 4-bit Qwen2.5-7B. Compared with continuous backfilling, default CoolFill cut median time from tool return to first token from 6.36 to 5.14 seconds. Mean background delivery time rose from 619 to 677 seconds. The replay repeats one held-out coding session on one device.

## What to improve

Replay the same waits on devices with different cooling systems. Measure whether a pause calibrated on one laptop still helps when the tool itself heats the CPU.

## Connections

[TraceLab](../tracelab/index.md) measures how long tools run. CoolFill [uses those waits](https://arxiv.org/pdf/2612.28004v1#page=5) to estimate the chance of a return during a proposed pause, then tests the policy on a session excluded from that estimate.

[PELM](../pelm/index.md) changes processor clocks and how deeply the model verifies draft tokens. CoolFill works without clock control and changes when background requests run, paying for cooling with queue delay.
