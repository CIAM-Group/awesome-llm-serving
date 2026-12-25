---
id: zipback
short_title: ZipBack
title: "ZipBack: Agentic LLM Serving with Lossless KV Compression and Write-Back"
authors:
  - Chanyoung Moon
  - Jinwoo Jeong
  - Jeongseob Ahn
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.34404v1
institutions: [korea-university]
primary_dimension: memory
dimensions: [memory]
problems: ["Duplicate host KV storage", "Decompression interference during decoding"]
featured: false
summary: "ZipBack compresses evicted BF16 cache blocks on the GPU and restores them in layer groups without changing their values."
---

## Why it matters

A host cache can be full of copies of the same prefixes still resident on the GPU. Writing a prefix only when the GPU evicts it frees space for more distinct histories, but puts the cost of saving it directly in the path of the next allocation.

## Core method

When an agent's prefix leaves the GPU, [ZipBack](https://arxiv.org/pdf/2612.34404v1#page=6) uses the otherwise idle GPU to compress blocks of 16 tokens. A table encodes common combinations of sign and exponent in four bits. Rare combinations get an extra byte, and all seven mantissa bits survive. Blocks that exceed their host slot go to a spare pool uncompressed.

When the agent returns, a [bounded GPU kernel](https://arxiv.org/pdf/2612.34404v1#page=7) reads host memory and restores BF16 pages in one pass. Small groups of early layers let attention start quickly. Larger groups later reduce kernel launches while other requests continue decoding.

## Contributions

The authors replace the host pool in SGLang HiCache and check restored blocks bit for bit. Comparing two uncompressed policies with compressed write-back separates the benefit of delayed copying from that of the codec.

## Strengths and limitations

With Qwen3-14B-AWQ on two RTX A5000 GPUs, 16 concurrent SWE-bench sessions and 18 GiB of host cache, [Figure 8](https://arxiv.org/pdf/2612.34404v1#page=8) reports mean first-token times of 35.9 seconds for write-through, 7.9 for ordinary write-back and 4.8 for ZipBack. At 100 GiB and up to 28 sessions all three policies hit 97.5% of prompt tokens, leaving little recomputation to avoid.

## What to improve

Repeat the replay with different models and the same host slot budget. Track the fraction of blocks that overflow into the spare pool and the effect on tail latency.

## Connections

[SGLang](../sglang/index.md) finds reusable prefixes in a radix tree and evicts cold leaves. ZipBack preserves the tree and saves those leaves in compressed host slots so they can survive GPU eviction.

[Strata](../strata/index.md) limits the thread blocks used by GPU copies to protect inference. ZipBack applies a similar limit to a kernel that also decompresses the values, and groups layers to keep the transfer fast enough.
