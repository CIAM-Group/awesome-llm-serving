---
id: symphony
short_title: SYMPHONY
title: "SYMPHONY: Enabling Compute-Memory Disaggregation in LLM Serving Systems"
authors:
  - Saurabh Agarwal
  - Bodun Hu
  - Anyong Mao
  - Aditya Akella
  - Shivaram Venkataraman
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-agarwal.pdf
institutions: [ut-austin, uw-madison]
primary_dimension: memory
dimensions: [memory, routing]
problems: ["Multi-turn cache reloads", "Uncertain user return times"]
featured: false
summary: "SYMPHONY uses an early session hint to fetch saved KV state before a user sends the next message and gives active inference priority over speculative copies."
---

## Why it matters

Keeping a conversation on one server can leave that server overloaded. Moving it to a quieter server usually puts a remote cache read on the critical path of the next reply.

## Core method

When a user starts typing, the client sends an advisory request with a session ID. The chosen node can stage the conversation before the full message arrives. [Figure 10](https://www.usenix.org/system/files/nsdi26-agarwal.pdf#page=8) shows the input event that triggers the hint.

The node fills spare GPU memory with prefetched state. Under pressure it can discard later layers first because a backing copy survives. If only host memory was available, asynchronous layer reads supply the history as the model runs.

## Contributions

The application can signal likely demand without promising an arrival time. The inference engine can reclaim GPU space even if a predicted follow-up never materializes.

## Strengths and limitations

On a ShareGPT chatbot replay with Llama 3.1 8B across two four-A100 nodes, [Figure 11](https://www.usenix.org/system/files/nsdi26-agarwal.pdf#page=10) compares 256 active SYMPHONY users with 64 vLLM users at similar mean time per output token. Reading and typing times were synthesized. They determine how much transfer time a hint can hide.

## What to improve

Replay measured intervals from typing to submission, including pasted prompts and abandoned messages. Compare early hints with fetching on submission at equal link capacity, tracking wasted bytes and first-token latency.

## Connections

[Mooncake](../mooncake/index.md) estimates whether to retrieve or recompute a prefix for an arriving request. SYMPHONY starts retrieving state for a session whose next request might never arrive.
