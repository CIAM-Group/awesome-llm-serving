---
id: "padding-aware"
short_title: "Padding-aware SD"
title: "Padding-Aware Adaptive Speculative Decoding for Efficient Deterministic LLM Serving"
authors: ["Jaeyeong Park","Changjo Lee","Myeonggyun Han"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.31105v1"
institutions: ["knu"]
primary_dimension: "decoding"
dimensions: ["decoding","scheduling"]
problems: ["Idle padding slots","Reproducible generation"]
featured: false
summary: "A fixed verification batch can spend empty rows on draft tokens while preserving the shape of the target model invocation."
---

## Why it matters

A server may reserve a fixed number of rows to make output reproducible as other requests arrive and leave. A quiet batch then executes many padding rows. The question is how to put them to work without changing the execution shape.

## Core method

Each request keeps one row for its current token. The controller ranks additional rows by the chance that the draft prefix survives to that position. [Section 3.3](https://arxiv.org/pdf/2612.31105v1#page=4) treats drafting depth as a cost paid by the entire batch, even if just one request will use the deepest token.

The [verification engine](https://arxiv.org/pdf/2612.31105v1#page=5) packs the chosen prefixes and pads the remaining rows. Masks isolate requests. Token selection follows committed output positions, so a rejected guess does not advance the logical stream for the next round.

## Contributions

The system separates a shared decision about how far to draft from individual decisions about how many guesses to verify. A fixed target shape no longer implies a fixed speculation length.

## Strengths and limitations

In [Figure 9](https://arxiv.org/pdf/2612.31105v1#page=8), the adaptive policy cut mean completion latency by 33.9% to 35.2% relative to Static-K at four to five queries per second. The mixed workload used Qwen3-32B on one H200 with 128 target rows. At one to two queries per second the policies were close and planning added overhead.

## What to improve

Vary the fixed row count while replaying identical arrivals. Measure controller time, unused rows and whether each output still matches a run without neighboring requests.

## Connections

[Adaptive speculation](../adaptive-speculation/index.md) tunes a shared draft length for each batch size. Padding-aware decoding adapts that choice to a fixed row budget and allocates different prefix lengths to requests.

[Cadence](../cadence/index.md) limits verification by the delay a protected request can afford. Padding-aware decoding limits it by spare rows in a fixed invocation, even when all requests can tolerate a longer step.
