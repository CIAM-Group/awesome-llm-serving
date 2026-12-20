---
id: cacheblend
short_title: "CacheBlend"
title: "CacheBlend: Fast Large Language Model Serving for RAG with Cached Knowledge Fusion"
authors: ["Jiayi Yao", "Hanchen Li", "Yuhan Liu", "Siddhant Ray", "Yihua Cheng", "Qizheng Zhang", "Kuntai Du", "Shan Lu", "Junchen Jiang"]
year: 2025
date: "2025-03-01"
venue: "EuroSys"
paper_url: https://arxiv.org/pdf/2405.16444
code_url: https://github.com/LMCache/LMCache
institutions: [uchicago, cuhk-shenzhen, stanford, microsoft-research]
primary_dimension: memory
dimensions: [memory]
problems: ["Non-prefix reuse", "Missing cross-passage attention"]
featured: false
summary: "CacheBlend reuses independently encoded passages and selectively recomputes positions whose state changes when the passages appear together."
---

## Why it matters

A search result used to be first in a prompt and now follows another document. Its words have not changed, but tokens inside it can now attend to the earlier document. Simply reusing the old state loses that interaction.

## Core method

CacheBlend retrieves cached states for each passage. An early attention comparison identifies positions likely to change. [Figure 9](https://arxiv.org/pdf/2405.16444#page=7) shows how each layer recomputes candidate positions, compares the resulting keys and values with the cached ones and retains high-deviation positions for the next layer. Other positions keep their cached state.

## Contributions

The system overlaps layer loading with selective computation. The linked LMCache repository is the upstream integration of this technique.

## Strengths and limitations

[Figure 12](https://arxiv.org/pdf/2405.16444#page=10) reports a 2.2× to 3.3× speedup in time to first token over full recomputation across four datasets including 2WikiMQA and MuSiQue. Mistral 7B and Yi-34B used one A40 each and Llama 70B used two. A token filtered out early may still matter in a later layer.

## What to improve

Place the only relevant fact in a different passage on each replay. Compare fixed and adaptive recomputation fractions on exact match and first-token latency.

## Connections

[Prompt Cache](../prompt-cache/index.md) can reuse modules computed in isolation. CacheBlend spends extra computation after retrieval to restore some interactions between modules.
