---
id: orca
short_title: Orca
title: "Orca: A Distributed Serving System for Transformer-Based Generative Models"
authors:
  - Gyeong-In Yu
  - Joo Seong Jeong
  - Geon-Woo Kim
  - Soojeong Kim
  - Byung-Gon Chun
year: 2022
date: 2022-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi22-yu.pdf
institutions:
  - snu
  - friendliai
primary_dimension: scheduling
dimensions:
  - scheduling
  - memory
problems:
  - Continuous batching
  - Variable sequence lengths
featured: true
summary: Orca changes batch membership after each model iteration so completed requests can leave and waiting prompts can join while other sequences keep decoding.
---

## Why it matters

Imagine two requests in a batch. One needs one output token and the other needs a hundred. If the engine returns control only when both finish, the short answer waits through 99 unnecessary steps. A new arrival also waits for the batch to drain.

## Core method

Orca gives the scheduler control after each forward pass. The engine processes a new request's prompt or the latest token of a continuing request. It returns one generated token per scheduled request. The scheduler returns completed answers, updates the remaining sequences and considers waiting arrivals for the next iteration.

The requests can have different history lengths. [Figure 5](https://www.usenix.org/system/files/osdi22-yu.pdf#page=7) shows how Orca concatenates token rows for shared linear projections, separates attention by request so each sequence sees only its own history, then combines the results for the next projection.

[Algorithm 1](https://www.usenix.org/system/files/osdi22-yu.pdf#page=9) considers eligible requests in arrival order. On admission it reserves enough key and value slots for the request's maximum total length. That guarantees space for future tokens, but a conservative limit can keep another request waiting.

## Contributions

- Defines an iteration as the point where the serving system can change batch membership.
- Shows how selective batching lets prompt processing and decoding share a forward pass.

## Strengths and limitations

In the [175B experiment](https://www.usenix.org/system/files/osdi22-yu.pdf#page=13), Orca handled 6.81 requests per second versus 0.185 for FasterTransformer at roughly 190 ms of median end-to-end latency per generated token. The test used synthetic Poisson arrivals and forced each request to reach its sampled output limit. The experiment measures normalized completion latency. Individual gaps between streamed tokens can still vary.

## What to improve

Replay the same arrivals with different declared length limits while holding actual output lengths fixed. Measure how often memory reservations block admission and how that changes first-token latency.

## Connections

[PagedAttention](../vllm/index.md) allocates cache blocks as sequences grow. [Sarathi-Serve](../sarathi-serve/index.md) changes how much prompt work a running batch accepts at each iteration.
