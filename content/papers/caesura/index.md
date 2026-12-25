---
id: caesura
short_title: Caesura
title: "Caesura: SLO-Aware Prefill Scheduling with Release-Aware Rollout for Bursty Traffic"
authors: [Zhixiang Zhou, Long Sha, Ming Chen, Yong Liu]
year: 2026
date: 2026-11-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.30744v1
code_url: https://github.com/Shawnpider/caesura-serving
institutions: [nyu, innoferra]
primary_dimension: scheduling
dimensions: [scheduling, memory]
problems: ["First-token deadlines during bursts", "Prefill head-of-line blocking"]
featured: false
summary: "Caesura may run one step of decoding alone when completing existing requests would free enough space for more waiting prompts to meet their first-token deadlines."
---

## Why it matters

A few hundred prompt tokens may fit beside an active batch, yet processing them can delay several nearly finished replies. A short decode step could free entire request slots and their KV pages, allowing more prompts to finish on time.

## Core method

[Algorithm 1](https://arxiv.org/pdf/2612.30744v1#page=5) tries several queue orders and chunk sizes, then adjusts individual requests in the best batch. It credits first tokens delivered on time and progress on urgent prompts, including new prefix pages that other waiting requests can reuse.

[Algorithm 2](https://arxiv.org/pdf/2612.30744v1#page=6) estimates remaining output lengths from previous requests with the same first prompt page, falling back to the wider history when necessary. For each candidate wait it removes decodes predicted to finish, frees their slots and KV in the simulated state, and plans again. If enough extra requests would meet their deadlines, it runs just one decode step before reconsidering.

## Contributions

The authors replace batch construction in SGLang without changing the model or kernels. Comparing the immediate planner with the full policy isolates the effect of anticipating memory releases.

## Strengths and limitations

In the [Mooncake long burst](https://arxiv.org/pdf/2612.30744v1#page=9) on a 400B-class MoE model and two B300 GPUs, 79.5% of requests received a first token within three seconds, versus 67.2% with the planner alone and 39.0% with SGLang longest-prefix scheduling. The tail moved the other way: p95 time to first token reached 245 seconds, versus 126.7 seconds for longest-prefix scheduling.

## What to improve

Set an explicit waiting limit for requests already predicted to miss their deadlines. Measure how much tail latency falls for each percentage point of deadline attainment lost.

## Connections

Caesura [replaces the prefill scheduler](https://arxiv.org/pdf/2612.30744v1#page=7) in [SGLang](../sglang/index.md) while retaining cached prefixes. It considers deadlines and future reuse when deciding whether a request with a shorter match should go first.

[Sarathi-Serve](../sarathi-serve/index.md) continues an unfinished prefill after reserving decode slots. Caesura can pause that prefill even when a chunk fits, trading immediate progress for a larger batch after a predicted release.
