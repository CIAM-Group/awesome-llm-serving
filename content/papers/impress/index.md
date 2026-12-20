---
id: impress
short_title: "IMPRESS"
title: "IMPRESS: An Importance-Informed Multi-Tier Prefix KV Storage System for Large Language Model Inference"
authors: ["Weijian Chen", "Shuibing He", "Haoyang Qu", "Ruidong Zhang", "Siling Yang", "Ping Chen", "Yi Zheng", "Baoxing Huai", "Gang Chen"]
year: 2025
date: "2025-02-01"
venue: "FAST"
paper_url: https://www.usenix.org/system/files/fast25-chen-weijian-impress.pdf
institutions: [zju, binjiang-ibds, zj-bigdata, huawei-cloud]
primary_dimension: memory
dimensions: [memory]
problems: ["Disk-bound prefix reads", "Query-dependent token importance"]
featured: false
summary: "IMPRESS samples attention heads to decide which prefix states to load from storage for the current query."
---

## Why it matters

Caching a long reference document on SSD can cost more time than reading the original tokens through the model. The relevant passages also change with the question.

## Core method

For each layer, IMPRESS first reads keys from a few probe heads. It compares the sets of positions those heads find important for the current query. If their [average Jaccard similarity](https://www.usenix.org/system/files/fast25-chen-weijian-impress.pdf#page=8) exceeds a threshold, the system uses the probes to identify important positions for other heads. Otherwise it checks more keys. Selected chunks move through the memory hierarchy for inference.

## Contributions

The method avoids reading every key merely to decide which values to fetch, while retaining a fallback for layers whose heads disagree.

## Strengths and limitations

With OPT models on one A100 and an SSD, [Figures 16 and 17](https://www.usenix.org/system/files/fast25-chen-weijian-impress.pdf#page=12) show lower average first-token time and I/O time than alternatives that include whole-prefix loading. The authors used warm caches and retained half the tokens for COPA versus a quarter on PIQA, RTE and OpenBookQA. Selective reads can miss evidence.

## What to improve

Test questions whose answers depend on one rare fact near the start of a long document. Sweep the head-agreement threshold and compare exact match and bytes read with full loading.

## Connections

[CachedAttention](../cachedattention/index.md) hides transfer latency by predicting when layers are needed. IMPRESS also changes how much of a layer is read, introducing a quality tradeoff.
