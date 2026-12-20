---
id: "sglang"
short_title: "SGLang"
title: "SGLang: Efficient Execution of Structured Language Model Programs"
authors: ["Lianmin Zheng","Liangsheng Yin","Zhiqiang Xie","Chuyue Sun","Jeff Huang","Cody Hao Yu","Shiyi Cao","Christos Kozyrakis","Ion Stoica","Joseph E. Gonzalez","Clark Barrett","Ying Sheng"]
year: 2024
date: "2024-12-01"
venue: "NeurIPS"
paper_url: "https://proceedings.neurips.cc/paper_files/paper/2024/file/724be4472168f31ba1c9ac630f15dec8-Paper-Conference.pdf"
code_url: "https://github.com/sgl-project/sglang"
institutions: ["stanford","uc-berkeley","sjtu","tamu","independent"]
primary_dimension: "memory"
dimensions: ["memory","scheduling","decoding"]
problems: ["Automatic prefix caching","Structured generation"]
featured: false
summary: "SGLang shares computed prefixes between calls, schedules requests for reuse and skips deterministic stretches of constrained output."
---

## Why it matters

A program that asks a model to evaluate several options may repeat the instructions and examples in every call. The server can spend much of its time processing the same tokens even when the application runs the calls concurrently.

## Core method

SGLang exposes branching and generation to the programmer. The runtime keeps processed prompts and generated continuations in a radix tree. Each path identifies tokens whose keys and values are stored in GPU pages. When a new prompt diverges midway along an edge, the runtime splits that edge and computes only the missing suffix.

[Figure 3](https://arxiv.org/pdf/2312.07104v2#page=5) illustrates why eviction starts at leaves. Removing a cold continuation leaves its common prefix available to other branches. The scheduler favors long matches in the waiting queue to use those pages before they are evicted.

For structured generation, a compressed finite state machine identifies stretches with only one valid continuation. The runtime can advance through deterministic text and process it together.

## Contributions

- Shares prefixes across calls without requiring callers to declare every reusable segment.
- Links scheduling decisions to the cache contents at execution time.

## Strengths and limitations

The [open-weight evaluation](https://arxiv.org/pdf/2312.07104v2#page=8) reports up to 6.4 times higher throughput across a suite of workloads. Program parallelism, caching and constrained decoding contribute differently across tasks. The offline hit-rate argument assumes enough cache for the longest request. Repeatedly favoring hits online can starve unrelated prompts.

## What to improve

Measure how long low-reuse tenants wait as the fraction of repeated prompts increases. Compare longest-prefix scheduling with an age limit.

## Connections

[PagedAttention](../vllm/index.md) supplies the idea of noncontiguous KV pages. RadixAttention indexes reusable token paths over pages. [Strata](../strata/index.md) extends that index to track pending and host-resident prefixes.
