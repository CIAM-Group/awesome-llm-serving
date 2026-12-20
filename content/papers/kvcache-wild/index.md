---
id: kvcache-wild
short_title: "KVCache in the Wild"
title: "KVCache Cache in the Wild: Characterizing and Optimizing KVCache Cache at a Large Cloud Provider"
authors: ["Jiahao Wang", "Jinbo Han", "Xingda Wei", "Sijie Shen", "Dingyan Zhang", "Chenguang Fang", "Rong Chen", "Wenyuan Yu", "Haibo Chen"]
year: 2025
date: "2025-07-01"
venue: "USENIX ATC"
paper_url: https://www.usenix.org/system/files/atc25-wang-jiahao.pdf
code_url: https://github.com/alibaba-edu/qwen-bailian-usagetraces-anon
institutions: [sjtu, alibaba]
primary_dimension: evaluation
dimensions: [evaluation, memory]
problems: ["Workload-dependent eviction", "Reuse distance"]
featured: false
summary: "A cloud trace study estimates how soon each class of request will reuse a cached block and uses that probability to choose eviction victims."
---

## Why it matters

A shared application prompt and the latest turn of a private chat might have been accessed at the same instant. They need not have the same chance of another hit before memory fills.

## Core method

The system fits reuse intervals separately for each workload. For a block of a given age, [Figures 23 and 24](https://www.usenix.org/system/files/atc25-wang-jiahao.pdf#page=12) estimate the probability of another access during its expected remaining cache lifetime. The eviction policy removes the lowest-scoring block and breaks ties against blocks later in the prefix.

## Contributions

The authors connect measurements of cloud traffic to an eviction rule tested in a GPU and host cache. The linked artifact provides anonymous traces and replay tools.

## Strengths and limitations

In the [scaled replay](https://www.usenix.org/system/files/atc25-wang-jiahao.pdf#page=13) of traces A and B on an eight-A800 server, the workload-aware policy improves hit rates over policies including LRU. Gains depend on cache size. For trace B, GPU memory alone already captures most of the available hits. The replay reconstructs token sequences from anonymous block identifiers.

## What to improve

Change the mix of application and chat traffic abruptly. Compare rolling fits and a fixed fit against LRU on missed prefix tokens and first-token latency during the transition.

## Connections

[SGLang](../sglang/index.md) evicts least recently used leaves to retain shared ancestors. This policy instead estimates the next reuse window by workload and uses block position to break ties.
