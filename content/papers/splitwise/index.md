---
id: splitwise
short_title: Splitwise
title: "Splitwise: Efficient Generative LLM Inference Using Phase Splitting"
authors:
  - Pratyush Patel
  - Esha Choukse
  - Chaojie Zhang
  - Aashaka Shah
  - Íñigo Goiri
  - Saeed Maleki
  - Ricardo Bianchini
year: 2024
date: 2024-03-01
venue: ISCA
paper_url: https://www.microsoft.com/en-us/research/wp-content/uploads/2023/12/Splitwise_ISCA24.pdf
code_url: https://github.com/Mutinifni/splitwise-sim
institutions: [washington, microsoft]
primary_dimension: disaggregation
dimensions: [disaggregation, scheduling, memory]
problems: [Phase placement, KV cache transfer, Cluster provisioning]
featured: true
summary: Splitwise assigns prompt processing and token generation to separate machine pools and overlaps KV transfers with computation to keep the second token from stalling.
---

## Why it matters

A prompt exposes many tokens to parallel computation. Once generation begins, each sequence contributes just one new token per step. An accelerator that excels at the first phase can spend much of the second waiting on memory. Splitwise asks how much a service could save by choosing hardware and batch sizes separately for each phase.

## Core method

The cluster scheduler assigns both workers at admission, comparing queue lengths in pending tokens. This gives the prompt worker a destination for its key and value tensors before it starts computing. Prompt workers cap the number of tokens in each batch. Generation workers batch requests until memory pressure forces them to queue. When a pool backs up, machines can temporarily serve mixed batches.

[Figure 11](https://www.microsoft.com/en-us/research/wp-content/uploads/2023/12/Splitwise_ISCA24.pdf#page=6) shows why the transfer schedule matters. Waiting for the full cache puts the entire copy between the first and second output tokens. For long prompts, Splitwise sends each layer's cache as soon as it is ready while subsequent layers compute. Short prompts use a single transfer to avoid repeated synchronization.

## Contributions

- Combines phase placement with a mechanism for sharing spare capacity during traffic spikes.
- Uses hardware profiles and trace simulation to compare cluster designs under latency, power and cost constraints.

## Strengths and limitations

In the unbatched coding experiment, [Section VI-A](https://www.microsoft.com/en-us/research/wp-content/uploads/2023/12/Splitwise_ISCA24.pdf#page=9) reports 16.5% extra latency for the second token relative to one machine, compared with 64% for serialized transfer. The larger cluster comparisons use [SplitwiseSim](https://github.com/Mutinifni/splitwise-sim). Their economics depend on the assumed interconnect, hardware prices and traffic mix.

## What to improve

Replay bursts of long prompts over a shared fabric. Measure second-token delay separately from average latency to expose congestion during simultaneous cache transfers.

## Connections

The [vLLM](../vllm/index.md) prototype transfers its paged cache blocks between workers. [DistServe](../distserve/index.md) independently studies the same phase split, choosing parallelism and placement for the request rate each GPU can sustain within both latency targets.
