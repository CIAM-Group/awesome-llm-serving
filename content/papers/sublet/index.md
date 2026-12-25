---
id: sublet
short_title: Sublet
title: "Sublet: Online LLM Replica Placement over Revocable GPU Leases"
authors: [Yebo Feng, Yuqiang Sun, Xiaojun Jia, Konglin Zhu, Lei Jiao, Yang Liu]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.32187v1
code_url: https://github.com/yebof/sublet
institutions: [ntu-sg, bupt, bj-multimodal, uoregon]
primary_dimension: scaling
dimensions: [scaling, routing]
problems: ["Revocable GPU capacity", "Replica replacement delays"]
featured: false
summary: "Sublet decides when spare GPUs are worth renting, how much warning to buy before a recall and when to warm a replacement replica."
---

## Why it matters

A service can rent an idle GPU cheaply and still lose money if the owner takes it back before the next replica is ready. Requests keep arriving during the changeover. Sending them to an on-demand service adds a cost that a comparison of hourly rents misses.

## Core method

For each additional replica, [Algorithm 2](https://arxiv.org/pdf/2612.32187v1#page=8) checks whether the fallback calls it could replace would cover rent and routing. It accounts for the time needed to load the model. When a lender gives notice, the policy can start a replacement while the old replica still serves.

A [spending guard](https://arxiv.org/pdf/2612.32187v1#page=7) compares proposed commitments with a safer policy that relies on leased capacity only during guaranteed windows. If a plan exceeds its allowance, the guard tries fewer purchases before switching policies. A separate routing step allocates traffic to available replicas within latency limits or uses fallback.

## Contributions

The analysis separates the value of advance notice from the cost of changing sites. The linked artifact supplies a simulator, trace download scripts and checks for the theoretical results.

## Strengths and limitations

Across [16 simulated weeks](https://arxiv.org/pdf/2612.32187v1#page=10) with 20 cloud clusters and four spot pools, the median overflow bill fell by 46.2% relative to sending all overflow to fallback. [Including the borrowers' own capacity](https://arxiv.org/pdf/2612.32187v1#page=11) reduced the median saving to 5.3%. The weeks rotate a single held-out series of demand and availability. The evaluation models replica performance rather than timing a live GPU deployment.

## What to improve

Replay recall notices on a small cluster and measure the full distribution of replacement times under concurrent checkpoint reads. Feed those measurements back into the rental decision.

## Connections

[ServerlessLLM](../serverlessllm/index.md) estimates checkpoint transfer time from model size and bandwidth to select a server. Sublet [combines the same transfer term](https://arxiv.org/pdf/2612.32187v1#page=21) with startup time to decide how early a replacement must begin loading before a lease ends.
