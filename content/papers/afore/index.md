---
id: afore
short_title: "AFORE"
title: "AFORE: Attention-FFN Disaggregation with Overlapped Reconfiguration of Experts"
authors:
  - Wenshuang Li
  - Youhe Jiang
  - You Peng
  - Jiawei Jiang
  - Binhang Yuan
year: 2026
date: 2026-10-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2610.03203v1
institutions:
  - hkust
  - cambridge
  - wuhan
primary_dimension: disaggregation
dimensions:
  - disaggregation
  - scheduling
problems:
  - Expert migration stalls
  - Stragglers at FFN workers
featured: false
summary: "AFORE sends actual expert counts ahead of a microbatch so feed-forward workers can copy needed replicas during earlier computation."
---

## Why it matters

The attention worker already knows which experts a token needs. If the feed-forward workers learn this only when activations arrive, balancing a hot expert across two GPUs can stall the very batch that needs help.

## Core method

The attention side runs the gate once. It sends token counts to a CPU planner while hidden states and routing metadata take the normal data path. [Figure 6](https://arxiv.org/pdf/2610.03203v1#page=12) shows how a shared queue delivers a placement and work split to each feed-forward worker.

Workers copy new replicas into unused slots during earlier microbatches. At the target boundary they check completion events and wait for any missing copy. Each worker processes a disjoint slice of the assignments for a replicated expert.

## Contributions

The design uses the target microbatch’s gate decisions instead of a historical forecast. It measures time spent copying weights separately from the wait that remains when those weights are needed.

## Strengths and limitations

On GLM-4.5-Air across 16 A100s, [Figure 8](https://arxiv.org/pdf/2610.03203v1#page=15) reports 10.1% to 17.6% more output throughput than the strongest competing policy per workload across ShareGPT, FineWeb, CodeForces and GSM8K. All [324 sampled targets](https://arxiv.org/pdf/2610.03203v1#page=17) finished copies before use. A shallower pipeline could expose migration costs absent from that sample.

## What to improve

Shorten the queue of in-flight microbatches at fixed arrival rate. Compare overlapped and blocking copies on exposed wait and p95 inter-token latency.

## Connections

[MegaScale-Infer](../megascale-infer/index.md) pipelines microbatches across separate attention and feed-forward workers to overlap communication and compute. AFORE uses the gap before feed-forward execution to move expert weights according to already known gate decisions.
