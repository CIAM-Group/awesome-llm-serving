---
id: "punica"
short_title: "Punica"
title: "Punica: Multi-Tenant LoRA Serving"
authors: ["Lequn Chen","Zihao Ye","Yongji Wu","Danyang Zhuo","Luis Ceze","Arvind Krishnamurthy"]
year: 2024
date: "2024-05-01"
venue: "MLSys"
paper_url: "https://arxiv.org/pdf/2310.18547"
code_url: "https://github.com/punica-ai/punica"
institutions: ["washington","duke"]
primary_dimension: "scheduling"
dimensions: ["scheduling","memory"]
problems: ["Multi-tenant LoRA","Adapter batching"]
featured: false
summary: "Punica runs a shared model pass for many tenants and applies each tenant's low rank update to its own rows."
---

## Why it matters

If every adapter needs its own queue, a busy service can still run dozens of tiny batches. Merging an adapter into the weights speeds up one tenant but prevents that copy of the model from serving another adapter in the same batch.

## Core method

The runtime groups rows that need the same adapter and records where each segment starts. The shared projection runs once on the packed input. For the adapter contribution, [segmented gather matrix vector multiplication](https://arxiv.org/pdf/2310.18547#page=4) selects the appropriate low rank factors for each segment. A shrink operation projects into the adapter rank and an expand operation adds the result to the shared output.

[The runner](https://arxiv.org/pdf/2310.18547#page=6) constructs segment indices before the forward pass. Since assignments stay fixed for that pass, layers reuse the same index information even when they have different weights.

## Contributions

Punica treats adapter choice as data for a batched kernel. A single batch can use one backbone and many different updates without materializing several complete models.

## Strengths and limitations

[Figure 9](https://arxiv.org/pdf/2310.18547#page=8) isolates the operator. With 64 distinct requests, latency rises from 72 to 118 microseconds as rank goes from 8 to 64. Batches with weight sharing are much less sensitive in this test. Kernel timings exclude queueing and adapter loading.

## What to improve

Hold the rank and batch size fixed while varying how many requests share each adapter. Measure when grouping overhead outweighs reuse.

## Connections

[Orca](../orca/index.md) separates request specific attention from shared projections. Punica adds a second source of variation inside a projection, the adapter assigned to each row.
