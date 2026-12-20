---
id: sarathi-serve
short_title: Sarathi-Serve
title: Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve
authors:
  - Amey Agrawal
  - Nitin Kedia
  - Ashish Panwar
  - Jayashree Mohan
  - Nipun Kwatra
  - Bhargav S. Gulavani
  - Alexey Tumanov
  - Ramachandran Ramjee
year: 2024
date: 2024-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi24-agrawal.pdf
code_url: https://github.com/microsoft/sarathi-serve
institutions:
  - georgia-tech
  - microsoft-research-india
primary_dimension: scheduling
dimensions:
  - scheduling
  - evaluation
problems:
  - Chunked prefill
  - Streaming latency
  - Pipeline bubbles
featured: true
summary: Sarathi-Serve schedules ongoing decodes first and spends the remaining token budget on prompt chunks to control pauses in streamed output.
---

## Why it matters

A server streaming several answers receives a long prompt. Processing the whole prompt immediately can delay the next token for every active user. Waiting for all answers to finish leaves the new user staring at an empty screen. The scheduler needs to decide how much prompt work fits into the next generation step.

## Core method

[Algorithm 3](https://www.usenix.org/system/files/osdi24-agrawal.pdf#page=10) budgets tokens per iteration. Each active decode takes one slot. The scheduler next continues a partially processed prompt, then admits new work if memory and token capacity allow. A prompt that exceeds the remaining budget is split across iterations. For example, with 512 slots and 32 active decodes, at most 480 prompt tokens fit in that step.

The budget depends on the model, hardware and target time between tokens. Profiling helps find a size that keeps decode steps short enough while using the GPU efficiently. More uniform batch durations can also reduce idle gaps between pipeline stages. Small chunks have a cost because attention must repeatedly read keys and values from earlier chunks.

## Contributions

- Combines chunked prompt processing with a scheduling rule that keeps ongoing decodes in the batch.
- Evaluates capacity under a tail latency constraint on streamed tokens.

## Strengths and limitations

The [Table 4 ablation](https://www.usenix.org/system/files/osdi24-agrawal.pdf#page=14) uses Yi-34B on two A100s with a 1,024-token budget. On the chat trace, combining both techniques reduced the 99th percentile gap between tokens from 0.68 seconds with hybrid batching alone to 0.14 seconds. Median time to first token rose from 0.53 to 0.76 seconds. The choice depends on which delay matters more to the application.

## What to improve

Measure whether adapting the token budget during a burst improves first-token latency while preserving the tail bound on streaming gaps.

## Connections

Sarathi-Serve extends the [vLLM](../vllm/index.md) implementation with paged chunked prefill. [DistServe](../distserve/index.md) handles interference by assigning the two phases to separate GPUs, introducing a cache transfer between them.
