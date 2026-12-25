---
id: "coordflow"
short_title: "CoordFlow"
title: "CoordFlow: Taming PCIe Contention Collapse via Time-Shared Link Scheduling for LLM Serving"
authors: ["Desen Sun","Sihang Liu"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.33453v1"
institutions: ["waterloo"]
primary_dimension: "scheduling"
dimensions: ["scheduling","memory"]
problems: ["PCIe contention","Collective stalls during offload"]
featured: false
summary: "CoordFlow schedules host copies and GPU exchanges on shared PCIe links so a weight prefetch cannot monopolize a port needed by the next layer."
---

## Why it matters

Starting a KV reload early seems harmless when a request is still waiting for admission. On some PCIe topologies, that copy can slow the GPU exchange needed by every request already running.

## Core method

CoordFlow groups peer transfers into [rounds](https://arxiv.org/pdf/2612.33453v1#page=6) in which each send and receive port is used at most once. The runtime overlaps those rounds with computation and keeps conflicting host traffic off the same path.

A synchronous exchange gets priority over a prefetch. Since an issued copy cannot be interrupted, the [scheduler](https://arxiv.org/pdf/2612.33453v1#page=7) profiles the gaps between urgent transfers and cuts lower priority work into pieces that fit. A newly ready collective can take the next gap without waiting for an entire reload.

## Contributions

The unit of scheduling is a link transfer, not a request. The design distinguishes transfers that block the next layer from those with time to spare even when both move the same kind of data.

## Strengths and limitations

The [link measurements](https://arxiv.org/pdf/2612.33453v1#page=10) show why topology matters. When peer traffic went through PCIe switches on the four A100 PIX/PXB server running Qwen3 expert and KV offloading workloads, FluxMoE and Strata came within 8% of CoordFlow’s link rate. The larger differences arose when transfers shared more of their path. Link bandwidth alone is not a request latency measurement.

## What to improve

Replay the same requests with randomized gaps between collectives. Track both how long urgent transfers wait and how often a lower priority reload misses its admission deadline.

## Connections

[Strata](../strata/index.md) limits GPU resources consumed by cache transfers so inference can continue. CoordFlow controls when copies use a shared PCIe path so the next collective can proceed.
