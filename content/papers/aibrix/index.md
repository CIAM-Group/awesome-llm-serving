---
id: aibrix
short_title: AIBrix
title: "AIBrix: Towards Scalable, Cost-Effective Large Language Model Inference Infrastructure"
authors:
  - Jiaxin Shan
  - Varun Gupta
  - Le Xu
  - Haiyang Shi
  - Jingyuan Zhang
  - Ning Wang
  - Linhui Xu
  - Rong Kang
  - Tongping Liu
  - Yifei Zhang
  - Yiqing Zhu
  - Shuowei Jin
  - Gangmuk Lim
  - Binbin Chen
  - Zuzhi Chen
  - Xiao Liu
  - Xin Chen
  - Kante Yin
  - Chak-Pong Chung
  - Chenyu Jiang
  - Yicheng Lu
  - Jianjun Chen
  - Caixue Lin
  - Wu Xiang
  - Rui Shi
  - Liguang Xie
year: 2025
date: 2025-02-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2504.03648
code_url: https://github.com/vllm-project/aibrix
institutions: [bytedance, michigan, uiuc, daocloud]
primary_dimension: routing
dimensions: [routing, scaling, memory]
problems: [Request routing, Distributed KV caching, Replica autoscaling, LoRA placement]
featured: true
summary: AIBrix exposes inference engine state to a Kubernetes gateway and controllers so they can route requests, share cached prefixes and scale replicas.
---

## Why it matters

Two replicas with identical request counts can have very different amounts of work queued. One may already hold the prefix for an incoming prompt. Another may need to load an adapter before it can respond. AIBrix gives the serving infrastructure access to these distinctions.

## Core method

A runtime sidecar connects each inference engine to the control plane. A controller can load several LoRA adapters into a pod and update which endpoints serve each adapter. At request time, the gateway applies a configured routing policy. Its options include favoring a cached prefix above a match threshold or picking the replica with the lowest KV cache usage.

A distributed cache lets engines reuse key and value tensors across nodes. A scan-resistant eviction policy favors frequently reused blocks, while asynchronous metadata updates reduce coordination overhead. The autoscaler collects metrics over sliding windows. A separate optimizer uses workload profiles and hardware benchmarks to choose a mix of GPUs under latency constraints.

## Contributions

- Connects request routing and replica management to signals exposed by inference engines.
- Tests distributed caching alongside three different vLLM configurations, including one with local prefix caching enabled.

## Strengths and limitations

On Bird-SQL with four NVIDIA A10 GPUs, [Table 1](https://arxiv.org/pdf/2504.03648#page=7) reports that adding distributed caching to vLLM prefix caching raises total throughput from 3,703 to 5,616 tokens per second. The 99th percentile of time to first token falls from 5.74 to 1.31 seconds. The table measures this caching configuration. It leaves open how much each routing policy contributes under changing traffic.

## What to improve

Vary prefix popularity independently of adapter demand. Track cache hits, queue depth and tail latency together to identify when routing toward reuse overloads a replica.

## Connections

[vLLM](../vllm/index.md) manages KV blocks within an inference engine. AIBrix coordinates reuse across replicas. [HeteroScale](../heteroscale/index.md) tackles a related sizing problem when the service must maintain a specific ratio of prefill to decode workers.
