---
id: bolt-kv
short_title: BOLT-KV
title: "BOLT-KV: Rethinking KV Movement in Confidential LLM Serving"
authors:
  - Tsubasa Takahashi
  - Shumpei Shiina
  - Haruka Takahashi
  - Takuya Hayashi
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.22447
institutions: [acompany]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["KV transfer interference", "Long gaps in streamed output"]
featured: false
summary: "BOLT-KV separates foreground inference from bulk KV movement and limits the size of each transfer submission on a confidential GPU."
---

## Why it matters

While one sequence saves a large cache to host memory, another needs a small transfer to keep decoding. On the confidential GPU configuration studied here, putting the two operations in different streams does not always keep the small one moving.

## Core method

In vLLM, BOLT-KV moves the foreground path onto an explicit nonblocking stream before graph capture. It then divides a background job into bounded submissions. [Section 4](https://arxiv.org/pdf/2612.22447#page=6) explains when each backend can issue the next piece. Splitting descriptors inside a single large call would not create those opportunities.

The mover continues as soon as the backend allows it. The original completion rule still applies to the whole job, even though foreground work may progress between pieces.

## Contributions

The paper separates delays associated with stream choice from competition between transfers in the same direction. It measures both token gaps and the cost of completing background work.

## Strengths and limitations

In the [vLLM cache-store experiment](https://arxiv.org/pdf/2612.22447#page=8) with BF16 Qwen3-8B on a confidential H100 NVL, bounding device-to-host submissions at 4 MiB alongside stream isolation cut 99th-percentile inter-token latency from 73.7 to 41.4 ms. The mean of the per-launch maxima was still 69.2 ms. The size cap is not a latency guarantee.

## What to improve

Hold background bytes per second fixed and vary the submission cap across copy directions. Track both foreground token gaps and the age of the oldest unfinished transfer.

## Connections

[FastServe](../fastserve/index.md) starts swaps early to overlap them with another request’s computation. BOLT-KV shows why a transfer already running in the background can still block a short foreground copy.
