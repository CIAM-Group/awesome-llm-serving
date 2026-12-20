---
id: evodp
short_title: EvoDP
title: "EvoDP: Capacity- and Prefix-Aware Decode Rank Scheduling for Disaggregated LLM Serving"
authors:
  - Zuxi Chen
  - Yuhuan Zhao
  - Mo Zhou
  - Jiawei Liang
  - Yiting Chen
  - Zibo Wang
  - Zhibin Wang
  - Sheng Zhong
  - Chen Tian
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.26085
institutions: [nju]
primary_dimension: routing
dimensions: [routing, memory, disaggregation]
problems: ["Decode rank saturation", "Prefix affinity hotspots"]
featured: false
summary: "EvoDP checks which decode ranks can accept a request before rewarding prefix reuse, then broadens the search if a preferred rank stays full."
---

## Why it matters

One decode instance can contain several GPUs with independent KV pools. A popular session can exhaust one pool while another rank still has space. Sending another turn to the best prefix match then creates a queue inside the worker.

## Core method

The controller checks capacity for the full prompt and decode headroom before counting a potential cache hit. A dispatch consumes a reservation until a worker report acknowledges it. This keeps two arrivals from spending the same free pages between reports.

[Figures 5 and 6](https://arxiv.org/pdf/2612.26085#page=5) show how EvoDP estimates prefix matches from recent dispatches. A delayed request first waits briefly for its preferred ranks, then becomes eligible elsewhere. For persistent blockage, the controller lets a single target drain to make room.

## Contributions

EvoDP separates capacity accounting from the prediction of which prefix pages remain cached. A stale prediction can waste a transfer without being treated as free capacity.

## Strengths and limitations

On a multi-turn chat and agent replay with GLM-5.3 on five eight-H200 nodes, [Section 6](https://arxiv.org/pdf/2612.26085#page=7) reports 34.2 TiB of logical KV transfer against 62.8 TiB for balancing by context tokens. Goodput under a four-second first-token target rose from 5.22 to 5.42 requests per second. Logical traffic is not measured wire traffic, and dispatch history cannot observe every cache eviction.

## What to improve

Delay worker reports and induce evictions independently. Track reservation errors, transferred bytes and the time long prompts spend waiting to isolate the two sources of stale information.

## Connections

[Mooncake](../mooncake/index.md) considers prefix location when selecting workers. EvoDP uses Mooncake for transfer but checks capacity inside the decode instance before choosing a destination rank.
