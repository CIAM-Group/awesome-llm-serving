---
id: callo
short_title: "Callo"
title: "Callo: Serving Cache-Miss Requests with Speculative Decoding on Invalidated KV under Prefill-Decode Disaggregation"
authors:
  - Jianjun Ou
  - Matthew Lentz
year: 2026
date: 2026-11-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2611.18459v1
institutions:
  - duke
primary_dimension: decoding
dimensions:
  - decoding
  - disaggregation
  - memory
problems:
  - Edited agent histories
  - Idle decode capacity during cache repair
featured: false
summary: "Callo drafts with stale KV while a separate worker rebuilds the edited prompt, then verifies against exact state before returning any drafts."
---

## Why it matters

A coding agent removes an old tool response. Most later text survives unchanged, but its attention history is now wrong. Waiting for prefill to rebuild the suffix leaves a decoder with spare slots and nothing to emit for this turn.

## Core method

The decode worker reuses the prefix before the edit and repositions cached keys for the retained text. It fills gaps from the edits in small chunks and uses this provisional context to draft while the prefill worker sends exact KV layer by layer.

Only the completion notice starts [verification](https://arxiv.org/pdf/2611.18459v1#page=5). The decoder runs the last prompt token and drafts together against the corrected cache. Under greedy decoding it commits the matching prefix and corrects the first disagreement. Speculation yields to ordinary work when the decoder fills.

## Contributions

Callo uses the target model itself with a provisional history. A streaming-only variant separates the latency saved by faster transfers from the benefit of accepted tokens.

## Strengths and limitations

In the [single-request ablation](https://arxiv.org/pdf/2611.18459v1#page=9) on SWE-agent retaining five tool outputs, Llama-3.3-70B ran across two H200 NVLs. Mean miss latency improved by a factor of 1.15 over vLLM with greedy verification, versus 1.01 for streaming alone. Isolated misses leave room for drafts that a busy decoder may not have.

## What to improve

Fix the edit locations and sweep decode occupancy. Compare streaming alone and speculation on accepted tokens per miss and the inter-token gaps of unrelated requests.

## Connections

[SpecInfer](../specinfer/index.md) verifies a tree of proposals from smaller models. Callo verifies a single continuation drafted by the target model with stale history, trading extra model storage for dependence on cache repair time.
