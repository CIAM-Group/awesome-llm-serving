---
id: parrot
short_title: "Parrot"
title: "Parrot: Efficient Serving of LLM-based Applications with Semantic Variable"
authors: ["Chaofan Lin", "Zhenhua Han", "Chengruidong Zhang", "Yuqing Yang", "Fan Yang", "Chen Chen", "Lili Qiu"]
year: 2024
date: "2024-07-01"
venue: "OSDI"
paper_url: https://www.usenix.org/system/files/osdi24-lin-chaofan.pdf
code_url: https://github.com/microsoft/ParrotServe
institutions: [sjtu, microsoft-research]
primary_dimension: scheduling
dimensions: [scheduling, memory, routing]
problems: ["Dependent model calls", "Intermediate data transfers"]
featured: false
summary: "Parrot exposes the result of one generation as an input to another, allowing the service to schedule dependent calls without waiting for a client round trip."
---

## Why it matters

A document summarizer may pass the running summary into the next chunk's prompt. If only the client knows this dependency, the service returns each intermediate summary and waits for it to come back.

## Core method

A call submits a placeholder called a Semantic Variable for its output. A later prompt can refer to that variable before its text is ready. The [submit and get interface](https://www.usenix.org/system/files/osdi24-lin-chaofan.pdf#page=6) lets the service build a dependency graph, fill the placeholder when the producer finishes and run the consumer when its inputs are available. The client can fetch just the final value.

## Contributions

The graph exposes both execution order and opportunities to place calls with shared prompt context on the same engine.

## Strengths and limitations

For chain summarization of arXiv papers with LLaMA 13B on one A100, [Figure 11](https://www.usenix.org/system/files/osdi24-lin-chaofan.pdf#page=11) reports up to a 1.38× end-to-end speedup over the vLLM baseline. The savings from avoiding intermediate client exchanges depend on network latency and chain length.

## What to improve

Vary client round-trip time and the number of steps while keeping total generated tokens fixed. Compare server-side dependencies with a client loop on the same engine.

## Connections

Parrot's [Algorithm 1](https://www.usenix.org/system/files/osdi24-lin-chaofan.pdf#page=8) can place queued calls with a shared prefix on one engine before either finishes. [SGLang](../sglang/index.md) favors calls with a long match in the engine's existing radix tree. The former can plan around a pending dependency while the latter exploits state that is already available.
