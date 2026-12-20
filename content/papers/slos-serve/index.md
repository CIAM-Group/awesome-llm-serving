---
id: slos-serve
short_title: "SLOs-Serve"
title: "SLOs-Serve: Optimized Serving of Multi-SLO LLMs"
authors: ["Siyuan Chen", "Zhipeng Jia", "Samira Khan", "Arvind Krishnamurthy", "Phillip B. Gibbons"]
year: 2025
date: "2025-04-01"
venue: "arXiv"
paper_url: https://arxiv.org/pdf/2504.08784
institutions: [cmu, google]
primary_dimension: scheduling
dimensions: [scheduling, decoding, routing]
problems: ["Mixed latency targets", "Admission control"]
featured: false
summary: "SLOs-Serve budgets prompt work against future decode obligations so different applications can share a GPU without imposing the tightest target on every batch."
---

## Why it matters

A summarizer needs to ingest a long document quickly but can stream at reading speed. A code assistant may tolerate a longer start yet need much faster generation.

## Core method

For a new prompt the [dynamic program](https://arxiv.org/pdf/2504.08784#page=5) considers requests in prefill deadline order. It tracks the token budget left for prompts after meeting the decode requirements of the admitted set. It can defer an infeasible arrival and choose how to divide prompt work among batches. [Figure 6](https://arxiv.org/pdf/2504.08784#page=6) shows how speculative steps can help a stream with a tighter generation target.

## Contributions

The method links admission to how much capacity remains after planning future batches, including the cost of verifying drafts.

## Strengths and limitations

For Azure chat arrivals with ShareGPT prompts, the [capacity study](https://arxiv.org/pdf/2504.08784#page=9) reports 1.41× to 1.70× the baseline capacity across OPT models on a four-A100 testbed. The comparison includes vLLM, Sarathi-Serve and DistServe and defines capacity using fewer than 10% violations. It leaves open how long deferred requests wait.

## What to improve

Count deferred jobs until completion. Compare dynamic admission and a fixed token cap on per-class deadline misses and the oldest waiting request during bursts.

## Connections

[Sarathi-Serve](../sarathi-serve/index.md) budgets a decode slot per active stream before filling a batch with prompt chunks. SLOs-Serve looks ahead across batches using each stream's timing requirements.
