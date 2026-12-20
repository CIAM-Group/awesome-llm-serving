---
id: kvserve
short_title: "KVServe"
title: "KVServe: Service-Aware KV Cache Compression for Communication-Efficient Disaggregated LLM Serving"
authors:
  - Zedong Liu
  - Xinyang Ma
  - Dejun Luo
  - Hairui Zhao
  - Bing Lu
  - Wenjing Huang
  - Yida Gu
  - Xingchen Liu
  - Zheng Wei
  - Jinyang Liu
  - Dingwen Tao
  - Guangming Tan
year: 2026
date: 2026-05-01
venue: SIGCOMM
paper_url: https://arxiv.org/pdf/2605.13734v1
code_url: https://github.com/hpdss-group/KVServe
institutions:
  - ucas
  - ict-cas
  - sjtu
primary_dimension: memory
dimensions:
  - memory
  - disaggregation
problems:
  - Variable KV transfer bandwidth
  - Compression overhead and quality loss
featured: false
summary: "KVServe profiles candidate compression pipelines offline and chooses among them at transfer time using bandwidth, measured codec costs and a quality target."
---

## Why it matters

A long prompt crossing a slow link can justify expensive compression. For a short prompt on a fast link the same codec may spend longer encoding and decoding than it saves in transmission.

## Core method

The [offline search](https://arxiv.org/pdf/2605.13734v1#page=7) combines compression components, measures quality and retains profiles with different tradeoffs among size, accuracy and processing cost. At runtime the controller estimates each feasible profile’s transfer time from the payload and available bandwidth, adding the cost of both codec stages.

When runtime timings drift, the [online controller](https://arxiv.org/pdf/2605.13734v1#page=9) compares the predicted winner with nearby alternatives. It learns the error in the latency estimate from completed transfers instead of exploring the entire codec space on live requests.

## Contributions

The vLLM integration separates quality profiling from online timing corrections. A workload-specific profile and a shared profile allow a direct test of how much task information matters.

## Strengths and limitations

In the [offline A100 evaluation](https://arxiv.org/pdf/2605.13734v1#page=11) of Qwen2.5-7B-Instruct on Qasper, the task-aware profile compressed KV by a factor of 8.60 with a score of 43.48, versus 4.96 and 41.05 for KIVI. The 97% relative accuracy target is a profiling constraint. On unseen HotpotQA the task-aware score of 55.11 falls below 97% of the BF16 score of 57.53.

## What to improve

Change the task mix at fixed bandwidth and compare shared and task-aware profiles. Report the fraction of windows below the quality target alongside transfer latency.

## Connections

[CacheGen](../cachegen/index.md) selects among pre-encoded chunks as bandwidth changes. KVServe also prices live encoding and decoding and uses observed timing errors to choose a transfer profile for new KV.
