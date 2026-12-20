---
id: "burstgpt"
short_title: "BurstGPT"
title: "BurstGPT: A Real-World Workload Dataset to Optimize LLM Serving Systems"
authors: ["Yuxin Wang","Yuhan Chen","Zeyu Li","Xueze Kang","Yuchu Fang","Yeju Zhou","Yang Zheng","Zhenheng Tang","Xin He","Rui Guo","Xin Wang","Qiang Wang","Amelie Chi Zhou","Xiaowen Chu"]
year: 2025
date: "2025-08-01"
venue: "KDD"
paper_url: "https://arxiv.org/pdf/2401.17644"
code_url: "https://github.com/HPMLL/BurstGPT"
institutions: ["hkrc","hkust-gz","huawei","hkust","hkbu","tsinghua","hit-sz"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scheduling"]
problems: ["Workload replay","Arrival bursts"]
featured: false
summary: "BurstGPT preserves arrival bursts and conversation patterns from a production service to test how engines behave under uneven load."
---

## Why it matters

Two traces can have the same mean request rate but require different amounts of cache at the busiest instant. Sampling each request independently can hide the peak that forces an engine to queue or fail.

## Core method

The authors separate concurrency, exchanges within a conversation and token lengths. A replay can compress the arrival timeline to fit a smaller testbed. The [request generator](https://arxiv.org/pdf/2401.17644#page=5) indexes a prompt pool by token count and chooses text matching a sampled length. It lets the running model produce the response rather than forcing a fixed completion length.

This separates the time a request arrives from the amount of work it brings. The authors change burstiness and length distributions independently to test which variation stresses an engine.

## Contributions

The release supplies both service traces and a procedure for converting workload statistics into executable requests. The repository link includes the dataset.

## Strengths and limitations

[Figure 14](https://arxiv.org/pdf/2401.17644#page=6) compares 2,000 queries from each of two traces at 0.326 requests per second on a single A800. BurstGPT produces higher mean latency and throughput than MAF2 in vLLM. Matching arrival rates did not match pressure on the KV cache. Sampled text cannot reconstruct the original prompts' prefix locality.

## What to improve

Keep timestamps and lengths identical and vary only how many prompts share a prefix. Measure peak KV occupancy before and after enabling prefix reuse.

## Connections

The [PagedAttention](../vllm/index.md) allocator grows a request in blocks. BurstGPT's replay shows why the number of requests growing simultaneously matters when evaluating that allocator in vLLM.
