---
id: heteroscale
short_title: HeteroScale
title: "Taming the Chaos: Coordinated Autoscaling for Heterogeneous and Disaggregated LLM Inference"
authors:
  - Rongzhi Li
  - Ruogu Du
  - Zefang Chu
  - Sida Zhao
  - Chunlei Han
  - Zuocheng Shi
  - Yiwen Shao
  - Huanle Han
  - Long Huang
  - Zherui Liu
  - Shufan Liu
year: 2025
date: 2025-08-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2508.19559
institutions: [bytedance-seed, nus]
primary_dimension: scaling
dimensions: [scaling, disaggregation, scheduling]
problems: [Coordinated autoscaling, Network-aware GPU placement, Phase balance]
featured: true
summary: HeteroScale uses decode token throughput to resize prefill and decode pools together while keeping communicating workers close in the network.
---

## Why it matters

A decode GPU can remain busy even as traffic falls. Scaling its pool from utilization alone risks keeping too many workers. Conversely, adding prefill capacity without enough nearby decoding capacity can overwhelm the next stage. Both decisions affect the latency users see.

## Core method

A pressure test sweeps the ratio of prefill to decode workers for a service and workload. The controller simulates candidate scaling policies at that ratio. In production, the preferred signal is decode tokens per second. A proportional controller compares measured throughput per instance with a target and derives capacity for both pools at the chosen ratio. Latency thresholds can trigger smaller corrective steps.

A deployment group binds the two roles to a network locality requirement. The scheduler walks a hierarchy of switches, nodes and GPU types to reserve compatible resources. If one role starts faster, service discovery can temporarily delay registering its excess instances. During scale-in, workers can be withdrawn from routing yet kept alive until latency checks confirm that removal is safe.

## Contributions

- Compares candidate control signals under the same initial capacity and resource quotas.
- Couples replica counts to placement and readiness so the phase ratio also applies as workers join the service.

## Strengths and limitations

[Figure 4](https://arxiv.org/pdf/2508.19559#page=11) shows how either phase can limit throughput on two services with different latency targets. [Section 4.3](https://arxiv.org/pdf/2508.19559#page=12) reports a 26.6 percentage point GPU utilization gap between services with and without HeteroScale on a representative day. A separate fleet comparison across dates reports 8.6 points. These observational comparisons cannot isolate the controller's effect from changes in service mix.

## What to improve

Test abrupt changes in prompt length or prefix reuse at fixed decode throughput. A shift in prefill demand could make the preset ratio inadequate even when the main control signal stays stable.

## Connections

[Mooncake](../mooncake/index.md) measures how a fixed cluster's phase ratio affects latency. HeteroScale uses a workload-specific ratio to coordinate changes in cluster size. [AIBrix](../aibrix/index.md) uses profiles to choose GPU types for a workload under a cost and latency budget.
