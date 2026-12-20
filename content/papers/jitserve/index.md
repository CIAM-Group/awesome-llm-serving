---
id: jitserve
short_title: JITServe
title: "JITServe: SLO-aware LLM Serving with Imprecise Request Information"
authors:
  - Wei Zhang
  - Zhiyu Wu
  - Yi Mu
  - Rui Ning
  - Banruo Liu
  - Nikhil Sarda
  - Myungjin Lee
  - Fan Lai
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-zhang-wei.pdf
code_url: https://github.com/UIUC-MLSys/JITServe
institutions: [uiuc, independent, google, cisco-research]
primary_dimension: scheduling
dimensions: [scheduling, evaluation]
problems: ["Uncertain response lengths", "Competing service deadlines"]
featured: false
summary: "JITServe revises the token rate each request needs to meet its deadline and uses that estimate to choose which requests can share a batch."
---

## Why it matters

An interactive answer needs regular tokens, while a tool call may only need a complete argument string by a deadline. Equal token rates can overserve the second request early and still leave too little time for its downstream calls.

## Core method

JITServe estimates an upper quantile of response length and compares an unfolding workflow with previously observed call graphs. The scheduler derives a minimum service rate from the remaining work and the time available. As tokens arrive, the tracker updates that estimate and can trigger a change in admission or preemption.

[Algorithm 1](https://www.usenix.org/system/files/nsdi26-zhang-wei.pdf#page=8) first filters candidates by priority. It orders those left by input length and slides a batch-sized window over the list, choosing the window with the largest sum of priorities. This limits the length variation inside a batch.

## Contributions

The service objective influences both which requests receive capacity and which requests run together. The evaluation counts tokens meeting their targets separately from completed requests that meet theirs.

## Strengths and limitations

In a [one-hour mixed workload](https://www.usenix.org/system/files/nsdi26-zhang-wei.pdf#page=11) covering chat, reasoning, research and code tasks on an A100 cluster, JITServe reports 1.3 to 1.7 times the token goodput of Learn to Rank across four models from Llama 3.1 8B to 70B, including two Qwen variants. The assigned deadlines and application mix affect this comparison. A higher token count need not mean more completed workflows.

## What to improve

Introduce a new tool branch absent from the historical graphs. Compare fixed arrival estimates against online updates using workflow deadline misses and wasted prefill after preemption.

## Connections

[Agentix](../agentix/index.md) favors programs with less service on their observed path. JITServe estimates what service is still needed before a deadline, which can raise the priority of a long-running program.
