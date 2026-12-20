---
id: libra
short_title: Libra
title: "Libra: Flexible Request Partitioning and Scheduling for Serving Unbalanced and Dynamic LLM Workloads"
authors:
  - Chaoyi Ruan
  - Yinhe Chen
  - Dongqi Tian
  - Yandong Shi
  - Yongji Wu
  - Jialin Li
  - Cheng Li
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-ruan-libra.pdf
institutions: [nus, ustc, uc-berkeley, iai-hfnl]
primary_dimension: scheduling
dimensions: [scheduling, disaggregation, memory]
problems: ["Prefill and decode imbalance", "Tail gaps between tokens"]
featured: false
summary: "Libra moves the handoff between workers to a token position chosen for each request, then adjusts local batches to protect streaming deadlines."
---

## Why it matters

After a burst of long prompts, prefill workers can be backed up while decode workers sit idle. A fixed handoff after the prompt leaves no way for those idle workers to process part of the prompt.

## Core method

Libra starts with a split at the predicted prefill boundary. [Algorithm 1](https://www.usenix.org/system/files/nsdi26-ruan-libra.pdf#page=8) estimates when each worker would finish its assigned work, including the new request. A bounded search moves the split toward a better balance. The second worker might take some prompt tokens, or the first might produce some output.

Workers transfer the necessary KV blocks in chunks. Each local scheduler uses latency profiles to decide how much prompt work will fit beside active decodes without stretching the interval between tokens past its target.

## Contributions

The global decision moves work between worker groups. The local decision bounds interference when a worker runs both phases. The paper tests both under mixed and changing input lengths.

## Strengths and limitations

With Qwen2.5-14B on an A100 testbed, an even mix of BurstGPT and Azure Code and a 100 ms token-gap target, [Table 3](https://www.usenix.org/system/files/nsdi26-ruan-libra.pdf#page=12) reports sustainable rates of 7.4 requests per second for Libra and 5.9 for fixed phase disaggregation. The search relies on profiled costs and estimated output lengths, which may change together under a new workload.

## What to improve

Replay alternating bursts of summarization and reasoning traffic. Introduce systematic output underestimates for reasoning jobs and compare handoff frequency and token-gap violations with a fixed phase boundary.

## Connections

[DistServe](../distserve/index.md) assigns separate workers to the prompt and generation phases. Libra lets the transfer boundary move inside either phase so a worker can help when the other side backs up.

Libra preserves the arrival pattern of a 42 minute segment of [BurstGPT](../burstgpt/index.md). Six minute goodput windows show whether adapting the partition boundary keeps up with changing prompt lengths. [Method and evidence](https://www.usenix.org/system/files/nsdi26-ruan-libra.pdf#page=17).
