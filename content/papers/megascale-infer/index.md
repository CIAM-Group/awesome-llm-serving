---
id: "megascale-infer"
short_title: "MegaScale-Infer"
title: "MegaScale-Infer: Efficient Mixture-of-Experts Model Serving with Disaggregated Expert Parallelism"
authors: ["Ruidong Zhu","Ziheng Jiang","Chao Jin","Peng Wu","Cesar A. Stuardo","Dongyang Wang","Xinlei Zhang","Huaping Zhou","Haoran Wei","Yang Cheng","Jianzhe Xiao","Xinyi Zhang","Lingjun Liu","Haibin Lin","Li-Wen Chang","Jianxi Ye","Xiao Yu","Xuanzhe Liu","Xin Jin","Xin Liu"]
year: 2025
date: "2025-09-01"
venue: "SIGCOMM"
paper_url: "https://chaojin0310.github.io/files/papers/SIGCOMM25-MegaScale-Infer.pdf"
institutions: ["pku","bytedance"]
primary_dimension: "disaggregation"
dimensions: ["disaggregation","scaling","routing"]
problems: ["Expert parallelism","Attention and FFN separation"]
featured: false
summary: "MegaScale-Infer places attention and experts on separate nodes and pipelines microbatches so both groups can stay busy."
---

## Why it matters

Attention must keep a growing history for every active sequence. An expert sees only the tokens routed to it. Splitting both modules across identical groups of devices can leave one short of memory and the other short of work.

## Core method

[Algorithm 1](https://chaojin0310.github.io/files/papers/SIGCOMM25-MegaScale-Infer.pdf#page=5) searches over attention and expert parallelism, the numbers of nodes and the microbatch size. It considers memory feasibility and how closely the two stages can match their execution times. Attention nodes retain the KV state and send routed activations to the expert pool.

While an expert group processes one microbatch, the attention group can work on another. The returned activations feed the next layer. [Figure 16](https://chaojin0310.github.io/files/papers/SIGCOMM25-MegaScale-Infer.pdf#page=13) separates a second issue, how demand varies across experts. The traffic observations motivate less frequent expert rebalancing during decoding than prefill.

## Contributions

The design makes the hardware mix and the schedule of communication part of the same deployment problem. Splitting modules creates an opportunity for overlap but does not guarantee it.

## Strengths and limitations

In the [Ampere ablation](https://chaojin0310.github.io/files/papers/SIGCOMM25-MegaScale-Infer.pdf#page=12), moving from one to two microbatches improves decoding throughput by 1.9 times at fixed microbatch size. The experiment intentionally balances stage times. A slow link or uneven expert load can leave gaps in the pipeline.

## What to improve

Hold total batch size fixed, introduce a burst targeted at one expert and measure idle time separately for attention and expert nodes.

## Connections

[Lina](../lina/index.md) predicts expert popularity within a batch and corrects after routing. MegaScale-Infer also considers how stable that distribution is across batches. [DistServe](../distserve/index.md) instead divides the system at the prefill to decode boundary.
