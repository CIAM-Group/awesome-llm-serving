---
id: hcache
short_title: "HCache"
title: "Fast State Restoration in LLM Serving with HCache"
authors: ["Shiwei Gao", "Youmin Chen", "Jiwu Shu"]
year: 2025
date: "2025-03-01"
venue: "EuroSys"
paper_url: https://arxiv.org/pdf/2410.05004
institutions: [tsinghua]
primary_dimension: memory
dimensions: [memory]
problems: ["Cache restoration bandwidth", "History recomputation"]
featured: false
summary: "HCache stores layer inputs outside the GPU and rebuilds keys and values from them, exchanging projection work for fewer bytes read."
---

## Why it matters

A returning conversation has fallen out of GPU memory. Copying both keys and values can saturate the link, while replaying the full prompt repeats attention and feedforward computation.

## Core method

HCache saves hidden states for each layer. When the request resumes, it loads one layer's states and applies the key and value projections. [Pipelined restoration](https://arxiv.org/pdf/2410.05004#page=5) fetches the following layer while those projections run, avoiding a full model pass over the history.

## Contributions

The paper identifies a third restoration choice between retrieving complete KV tensors and storing only the original tokens.

## Strengths and limitations

In [Figure 9](https://arxiv.org/pdf/2410.05004#page=9) and the accompanying [analysis](https://arxiv.org/pdf/2410.05004#page=10), ShareGPT4 conversations show 1.27× to 1.90× first-token speedups over KV offload. Llama 2 7B and 13B each ran on one A100, OPT-30B on four. [Grouped-query attention](https://arxiv.org/pdf/2410.05004#page=13) reduces the size of stored KV and can remove the transfer advantage of hidden states.

## What to improve

Hold context length fixed and sweep the number of KV heads. Compare bytes moved and restoration time against direct KV offload at each head count.

## Connections

[CachedAttention](../cachedattention/index.md) overlaps moving saved keys and values with inference. HCache changes what crosses the link and spends GPU operations to reconstruct those tensors.
