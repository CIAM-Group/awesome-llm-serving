---
id: "wattgpuplus"
short_title: "WattGPU+"
title: "Estimating the Energy of LLM Inference Services on Unmeasured GPUs"
authors: ["Mauricio Fadel Argerich","Jonathan Fürst","Marta Patiño-Martínez"]
year: 2026
date: "2026-12-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2612.11374v1"
code_url: "https://github.com/maufadel/wattgpuplus"
institutions: ["upm","zhaw"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scaling"]
problems: ["Unmeasured GPUs","Idle energy and replica counts"]
featured: false
summary: "WattGPU+ estimates the power needed to serve a traffic trace on hardware the operator has not benchmarked."
---

## Why it matters

A GPU that uses little energy per token at saturation can be expensive overnight. A lightly loaded service still pays for an idle board, and extra replicas can multiply that cost.

## Core method

[Figure 2](https://arxiv.org/pdf/2612.11374v1#page=7) starts with a GPU specification sheet and a model configuration. Three predictors estimate power, time between tokens and offline throughput. Analytical corrections adjust those estimates for sequence lengths, batch size and load.

For each time interval the [service estimator](https://arxiv.org/pdf/2612.11374v1#page=11) rounds the required replica count up and keeps at least one GPU. It divides traffic among those replicas and estimates power at that load. Repeating this calculation across the trace gives each hardware option a total energy bill.

## Contributions

The method can compare devices before a team has access to all of them. The published repository includes the measurement data used to evaluate this prediction problem.

## Strengths and limitations

In [Table 12](https://arxiv.org/pdf/2612.11374v1#page=20), withholding the target GPU gave an 11.0% median absolute percentage error for weekly energy across 91 combinations. The authors combined scaled Azure traffic with measured reference points on configurations where one GPU could handle the peak. This does not test the cost of starting extra replicas.

## What to improve

Compare the estimate with metered energy during real scale changes. Include both startup time and a minimum interval before removing a replica.

## Connections

[AIBrix](../aibrix/index.md) uses workload profiles and device benchmarks to select a hardware mix under latency constraints. WattGPU+ estimates energy from specifications and traffic when the candidate device cannot be measured.
