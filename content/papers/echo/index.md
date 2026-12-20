---
id: echo
short_title: ECHO
title: "ECHO: Efficient KV Cache Offloading with Lossless Prefetching for Serving Native Sparse Attention LLMs"
authors:
  - Guangda Liu
  - Wenhao Chen
  - Chengwei Li
  - Zhenyu Ning
  - Jing Lin
  - Yiwu Yao
  - Quan Chen
  - Shixuan Sun
  - Jieru Zhao
  - Minyi Guo
year: 2026
date: 2026-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi26-liu-guangda.pdf
code_url: https://github.com/sjtu-zhao-lab/ECHO
institutions: [sjtu, huawei, guizhou]
primary_dimension: memory
dimensions: [memory, scheduling]
problems: ["Sparse attention cache misses", "Exposed host transfers"]
featured: false
summary: "ECHO starts fetching likely attention entries while the indexer is still scoring tokens, then retrieves any missing members of the exact selection."
---

## Why it matters

A sparse attention layer reads only a few tokens from a long history. If it waits for the complete ranking before fetching those tokens from the host, the link sits idle during scoring and attention waits for the transfer.

## Core method

During decode, ECHO tracks a moving average of the score at the cutoff for the top k tokens. A token that clears the predicted cutoff can start moving to the GPU while the indexer scores the rest. During prefill, scoring one query block can overlap fetching candidates for the previous block.

[Sections 3 and 5](https://www.usenix.org/system/files/osdi26-liu-guangda.pdf#page=7) separate early copies from the final attention decision. After exact selection, ECHO fetches every missing winner. A bad guess spends bandwidth but cannot drop a selected token.

## Contributions

The indexer issues prefetches directly. Per-layer mappings let different layers keep different portions of the history resident while the host retains the full cache.

## Strengths and limitations

With all InfiniteBench requests submitted together, 256 output tokens each and a 4-bit DeepSeek-V3.2-Exp deployment on eight H20 GPUs, [Figure 12](https://www.usenix.org/system/files/osdi26-liu-guangda.pdf#page=12) reports up to 2.15 times SGLang’s generation throughput. The decode worker uses precomputed prompt state. At light load, cache management and remaining transfers can increase the gap between tokens.

## What to improve

Alternate prompts with stable and rapidly shifting attention sets. Compare predicted and exact-only fetching at fixed GPU capacity, logging unused bytes and high-percentile token gaps.

## Connections

[Strata](../strata/index.md) starts loading a known prefix and looks for computation to cover the copy. ECHO can begin before the sparse attention set is known, trading extra bytes for an earlier start.
