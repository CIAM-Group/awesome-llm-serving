---
id: core-app
short_title: "CoRE + APP"
title: "Coordinated KV Cache Residency and Adaptive Prefix Eviction for Agentic LLM Serving"
authors:
  - Chaofan Ling
  - Xuebing Yu
  - Yingquan Wang
  - Entong Li
  - Shihao Zhang
  - Lina Lu
  - Rongzhao Zhang
  - Shiliang Fan
  - Cong Pan
  - Xianggen Cheng
  - Li Zeng
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.16206v1
institutions:
  - sribd
  - huawei
primary_dimension: memory
dimensions:
  - memory
problems:
  - Duplicate KV replicas
  - Prefix invalidation after edits
featured: false
summary: "CoRE makes cached blocks reachable across instances and reclaims duplicates first, while APP ranks remaining prefixes by how much a returning session can still use."
---

## Why it matters

An agent changes an early tool result. The old suffix can occupy thousands of cache slots even though the next turn must recompute it. Meanwhile another replica may be storing a second copy of the unchanged prefix.

## Core method

CoRE looks up successive prompt blocks across local memory, peer accelerators and host memory until the first miss. A peer read can leave a copy behind. Under pressure the [directory](https://arxiv.org/pdf/2612.16206v1#page=5) lets an instance discard redundant copies before sending its last local copy of a unique block to the host.

On the host, APP gives invalidated private tails first eviction priority. For other candidates it estimates how far the next turn will reuse a session's prefix. [Algorithm 1](https://arxiv.org/pdf/2612.16206v1#page=8) scores three possible return models by the reusable blocks they would have retained, including one that counts intervening requests rather than seconds.

## Contributions

Separate residency and eviction switches let the experiments distinguish access to a larger pool from better choices about which blocks survive.

## Strengths and limitations

In [Table 1](https://arxiv.org/pdf/2612.16206v1#page=9), four Ascend 910B NPUs served Qwen3-30B-A3B-Instruct-2507 with a 120 GB Mooncake host tier. CoRE alone cut mean time to first token on Codex from 24.73 to 15.31 s versus the stock connector. On SWE-agent it rose from 0.423 to 0.464 s. There the baseline already served nearly all prompt blocks from cache.

## What to improve

Hold the hit rate fixed and vary peer bandwidth. Compare duplicate-first reclamation against retaining one extra copy for hot prefixes, measuring transfer stalls and first-token latency.

## Connections

[Mooncake](../mooncake/index.md) lets frequently read prefixes spread across workers. CoRE uses a directory to reclaim redundant copies first, trading some local hits for more distinct reachable prefixes.
