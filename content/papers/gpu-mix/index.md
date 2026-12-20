---
id: "gpu-mix"
short_title: "GPU Mix"
title: "Demystifying Cost-Efficiency in LLM Serving over Heterogeneous GPUs"
authors: ["Youhe Jiang","Fangcheng Fu","Xiaozhe Yao","Guoliang He","Xupeng Miao","Ana Klimovic","Bin Cui","Binhang Yuan","Eiko Yoneki"]
year: 2025
date: "2025-07-01"
venue: "ICML"
paper_url: "https://arxiv.org/pdf/2502.00722"
institutions: ["cambridge","hkust","pku","eth-zurich","purdue"]
primary_dimension: "scaling"
dimensions: ["scaling","routing"]
problems: ["Heterogeneous fleets","Workload assignment"]
featured: false
summary: "The planner chooses GPU types, replica configurations and traffic fractions together under an hourly budget."
---

## Why it matters

Two requests of the same total length can put very different demands on hardware. A long prompt spends more time in prefill, while a long answer repeatedly reads model state. The best accelerator for one mix may be too expensive for the other.

## Core method

The planner groups work by input and output characteristics. For each feasible replica configuration it estimates how much work of each class the replica can process. The [optimization problem](https://arxiv.org/pdf/2502.00722#page=7) chooses counts of replicas and fractions of each class assigned to them. Memory, device inventories and rental prices constrain that choice.

Rather than minimize the completion time directly in one large integer program, the planner tests whether a candidate time is feasible and narrows the interval by binary search. A different workload assignment can make the same hardware feasible at a shorter time.

## Contributions

It separates the effect of choosing a fleet from the effect of routing work within that fleet. Both decisions can change the budget needed to serve the same demand.

## Strengths and limitations

The [Llama 3 experiments](https://arxiv.org/pdf/2502.00722#page=8) use sampled Swiss AI Center, WildChat and Azure traffic. The best homogeneous alternative changes with the workload. In particular, H100 is the strongest homogeneous baseline on the first two traces. The planner relies on estimated service rates and a workload mix that remains useful after planning.

## What to improve

Replay a shift from long inputs to long outputs before the next planning cycle. Compare immediate rerouting against waiting for a new fleet configuration.

## Connections

[AIBrix](../aibrix/index.md) uses model profiles to size heterogeneous deployments against service targets. Here the optimization also assigns fractions of each workload class to the selected replicas under a fixed budget.
