---
id: adaptive-speculation
short_title: "Adaptive speculation"
title: "The Synergy of Speculative Decoding and Batching in Serving Large Language Models"
authors: ["Qidong Su", "Christina Giannoula", "Gennady Pekhimenko"]
year: 2023
date: "2023-10-01"
venue: "arXiv"
paper_url: https://arxiv.org/pdf/2310.18813
institutions: [toronto, centml, vector]
primary_dimension: decoding
dimensions: [decoding, scheduling]
problems: ["Speculation length", "Changing batch sizes"]
featured: false
summary: "A lookup table selects how far to draft for the current batch size, limiting verification work when other requests already keep the GPU busy."
---

## Why it matters

One request leaves room to verify several guesses in parallel. With many requests in flight the same guesses can overload the verifier, especially if it rejects the first token.

## Core method

In the [profiling stage](https://arxiv.org/pdf/2310.18813#page=5), the authors try different draft lengths on sampled prompts. For each batch size they store the length with the lowest measured latency. When a batch arrives, the server uses that entry to configure how many tokens the small model proposes before the large model checks them.

## Contributions

The [hardware sweep](https://arxiv.org/pdf/2310.18813#page=3) shows why a draft length chosen on one GPU may be a poor default on another, even with identical model weights and batch size.

## Strengths and limitations

On an RTX 3090 with OPT-125M drafting for OPT-6.7B, [Figure 4](https://arxiv.org/pdf/2310.18813#page=6) reports a speedup over ordinary decoding of 2.73× at batch size one and 1.31× at 32. The test uses Chatbot Instruction Prompts with a fixed 128 new tokens per prompt. Batch size alone cannot capture how often proposals succeed on a new domain.

## What to improve

Switch the traffic from chat to code mid-run. Compare the table with a controller that also tracks recent acceptance rates, measuring latency per committed token.

## Connections

[SpecInfer](../specinfer/index.md) spends verification capacity on several branches. This policy adjusts the length of a single path to leave capacity for other requests.
