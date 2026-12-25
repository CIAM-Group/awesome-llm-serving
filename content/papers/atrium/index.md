---
id: atrium
short_title: Atrium
title: "Atrium: Toward Oracle-Level KV Cache Management"
authors:
  - Yangmin Li
  - Mingyuan Ma
  - Zheyu Fu
  - Yueying Li
  - Pantea Zardoshti
  - Balaram Buddharaju
  - Patrice Castonguay
  - Kaixi Matteo Chen
  - Pietro Cicotti
  - Kaunil Dhruv
  - Akhil Goel
  - Jacob Hinkle
  - Grace Ho
  - Peiheng Hu
  - Po-Han Huang
  - Chien-Chun Hung
  - Wonchan Lee
  - Kyle Liang
  - Julien Lin
  - Simeng Liu
  - Liqiang Lu
  - Ashwin Nanjappa
  - Zachary Patel
  - Rohith Reddy Rachala
  - Rajasi Saha
  - Alex Settle
  - Fan Shi
  - Iman Tabrizian
  - Jun Wan
  - Shu Wang
  - Xiao Wang
  - Yiqi Xue
  - Shu-Hao Yeh
  - Dongfeng Yu
  - Chulian Zhang
  - Guiju Zhang
  - Octi Zhang
  - Yanxin Zhang
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.38356v1
institutions: [nvidia]
primary_dimension: memory
dimensions: [memory, disaggregation]
problems: ["Duplicate KV storage across phases", "Reusing prefixes after a decode finishes"]
featured: false
summary: "Atrium keeps the KV copy delivered to the decoder as the main copy of a turn so any prefill worker can reuse it."
---

## Why it matters

An agent returns with the same long history plus a few new tokens. The previous decoder already received the whole prompt. Copying that state to a separate shared store while decode runs spends memory twice on the same history.

## Core method

[Figure 8](https://arxiv.org/pdf/2612.38356v1#page=28) follows one turn. The directory suggests where to find the prefix on arrival, but does not pin it while the request queues. When prefill starts, the worker gets a short lease on the prefix still available and reads it layer by layer. It computes the missing suffix.

When the decoder claims the transferred pages, the directory designates them as the main copy. They stay in place after generation. Other copies can be reclaimed. Under memory pressure the directory [moves idle state](https://arxiv.org/pdf/2612.38356v1#page=11) to host memory in small slices. Even spare prefill GPU pages can temporarily hold blocks that host memory would otherwise evict.

## Contributions

The authors separate the capacity gained by retaining the handoff copy from the gains of changing eviction policy. The directory handles locations and permissions while workers transfer tensors directly.

## Strengths and limitations

In an AgentX replay of 756 sessions with Muse Spark on 32 GB300 GPUs and 600 GiB of host cache per node, [Figure 6](https://arxiv.org/pdf/2612.38356v1#page=18) reports 94,900 total tokens per second per GPU after retaining the handoff copy, versus 54,500 with a shared store. This change alone still missed the ten-second first-token target at the 90th percentile. The experiment first met it after adding both spare prefill memory and eviction by value.

## What to improve

Replay the same sessions while constraining bandwidth to remote decode nodes. Measure when reading the main copy costs more than keeping another local copy of a popular prefix.

## Connections

[DistServe](../distserve/index.md) transfers a prompt's KV from prefill to decode to continue the current request. Atrium gives that transfer a second purpose by keeping the received state available to later turns across the cluster.

[CoKV](../cokv/index.md) assigns each page to a rank by hashing and gathers pages from those owners. Atrium lets main ownership follow the handoff and later demotions. A prefill worker must therefore check the current locations again when it reads.
