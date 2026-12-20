---
id: "vidur"
short_title: "Vidur"
title: "Vidur: A Large-Scale Simulation Framework for LLM Inference"
authors: ["Amey Agrawal","Nitin Kedia","Jayashree Mohan","Ashish Panwar","Nipun Kwatra","Bhargav S. Gulavani","Ramachandran Ramjee","Alexey Tumanov"]
year: 2024
date: "2024-05-01"
venue: "MLSys"
paper_url: "https://arxiv.org/pdf/2405.05465"
code_url: "https://github.com/microsoft/vidur"
institutions: ["georgia-tech","microsoft-research-india"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scheduling","scaling"]
problems: ["Serving simulation","Configuration search"]
featured: false
summary: "Vidur estimates serving latency by replaying requests through a scheduler whose operations are timed from hardware profiles."
---

## Why it matters

A change in tensor parallelism can shorten one iteration yet leave fewer replicas for queued requests. Measuring an isolated kernel cannot tell an operator which effect dominates at a given arrival rate.

## Core method

Vidur profiles representative operator shapes and fits timing models for unseen sizes. An event simulator advances the clock using the predicted durations. When a stage completes, the next decision uses the new queue and memory state rather than a fixed average batch size.

[Section 4.5](https://arxiv.org/pdf/2405.05465#page=6) separates routing across replicas from batching and KV admission within a replica. A third scheduler handles work at a pipeline stage. Replacing just one policy lets the same requests exercise different admission rules under the same timing model.

## Contributions

The framework turns device measurements into a way to compare deployments under both first token and streaming latency constraints.

## Strengths and limitations

[Figure 4](https://arxiv.org/pdf/2405.05465#page=9) compares simulated and measured normalized latency at 85% of capacity across four models and three dynamic traces. Most errors are below 5%. Near saturation, even a small timing error can place one run in overload while the other remains stable.

## What to improve

Report the uncertainty in the predicted saturation point. Test whether candidate configurations stay in the same order when service times vary within the measured residuals.

## Connections

[PagedAttention](../vllm/index.md) changes how many active sequences fit in memory. Vidur models that admission decision in its replica scheduler and checks the resulting latency against an instrumented vLLM implementation.
