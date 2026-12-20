---
id: "serving-survey"
short_title: "Serving Survey"
title: "LLM Inference Serving: Survey of Recent Advances and Opportunities"
authors: ["Baolin Li","Yankai Jiang","Vijay Gadepally","Devesh Tiwari"]
year: 2024
date: "2024-09-01"
venue: "IEEE HPEC"
paper_url: "https://arxiv.org/pdf/2407.12391v1"
institutions: ["northeastern","mit"]
primary_dimension: "evaluation"
dimensions: ["evaluation","memory","scheduling","disaggregation"]
problems: ["Serving system design","Service quality metrics"]
featured: false
summary: "This survey connects memory management, batching, phase placement and application-specific workloads to different sources of serving delay."
---

## Why it matters

A memory optimization can admit a larger batch yet leave a user waiting longer for the next token. This survey helps locate the decision that changed before choosing a metric to evaluate it.

## Core method

The authors organize systems work around how a request moves through the server. [Figure 2](https://arxiv.org/pdf/2407.12391v1#page=2) separates the initial prompt pass from successive decoding steps. Keys and values survive across those steps. Their growing footprint affects how many requests fit and which requests can start.

Section III distinguishes how cache space is allocated from how stored results are reused. [Section IV](https://arxiv.org/pdf/2407.12391v1#page=4) then compares changing batch membership, dividing prompt work across steps and placing the phases on different devices. Later sections consider cluster operations, user experience and applications such as retrieval and mixtures of experts.

## Contributions

- Connects per-request memory decisions to system throughput and placement.
- Identifies workloads where token delivery over time matters even when average completion latency stays constant.

## Strengths and limitations

The paper focuses on work from January 2023 through June 2024 and uses earlier systems as context. It synthesizes experiments from different deployments. A speedup reported for one model and arrival process cannot rank another system tested under different service targets.

## What to improve

Build a comparison matrix that fixes the model and hardware and records the arrival trace, input and output lengths, cache state and permitted tail latency for every experiment.

## Connections

[Orca](../orca/index.md) changes when a waiting request can enter. [PagedAttention](../vllm/index.md) changes how much memory it needs at entry. The survey also relates [DistServe](../distserve/index.md) to the decision of where those phases run.
