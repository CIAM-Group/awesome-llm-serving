---
id: "alcor"
short_title: "Alcor"
title: "Alcor: CPU-Assisted Hot-Expert Load Balancing for Distributed MoE Inference"
authors: ["Tian Pan","Xingxing Liu","Ziyang Yang","Jingliang Liu","Yi Xie","Bin Guo","Zhongliang Zhou","Mao Miao","Hao Wang","Yi Liu","Mingfei Ma","Yongzhan He","Peilong Wang","Zhenyu Hou","Dou Shen"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.16088v1"
institutions: ["baidu","bupt","intel"]
primary_dimension: "routing"
dimensions: ["routing","scaling"]
problems: ["Hot expert imbalance","CPU work on the critical path"]
featured: false
summary: "Alcor diverts a bounded number of branches to CPU copies of popular experts before the GPU dispatch begins."
---

## Why it matters

An expert replica on another GPU helps only after traffic has moved to it. A sudden burst can delay a whole decoding step while CPU cores on the source machine sit idle.

## Core method

The source rank checks routed branches against a small set of CPU assignments [before dispatch](https://arxiv.org/pdf/2612.16088v1#page=6). It sends at most a configured number to local CPU experts while the remaining branches take the normal GPU path. The CPU returns its outputs to the source for combination.

The next assignment depends on demand. [Figure 10](https://arxiv.org/pdf/2612.16088v1#page=8) explains why counting only GPU traffic fails: a successful diversion would make a hot expert look cold. Alcor adds diverted branches back into the demand estimate.

## Contributions

CPU assistance reacts to shifts between slower GPU placement changes. The branch cap bounds how much work can take the detour through host memory.

## Strengths and limitations

On four nodes with 16 accelerators running DeepSeek-V4-Flash, [Section 5.2](https://arxiv.org/pdf/2612.16088v1#page=11) reports 7.1% higher per GPU decode throughput on ShareGPT than with offloading disabled, using 1,024 input and output tokens. [Table 1](https://arxiv.org/pdf/2612.16088v1#page=12) shows the host cost. Memory use per node rose from roughly 50 to 310 GiB.

## What to improve

Run the same bursts with the host also processing prompts. Measure when CPU queueing makes the diverted branches finish later than the GPU path.

## Connections

[Lina](../lina/index.md) predicts popular experts and adjusts their GPU assignments after routing. Alcor leaves that slower placement decision in place and diverts selected branches to host copies before the exchange.
