---
id: "dlora"
short_title: "dLoRA"
title: "dLoRA: Dynamically Orchestrating Requests and Adapters for LoRA LLM Serving"
authors: ["Bingyang Wu","Ruidong Zhu","Zili Zhang","Peng Sun","Xuanzhe Liu","Xin Jin"]
year: 2024
date: "2024-07-01"
venue: "OSDI"
paper_url: "https://www.usenix.org/system/files/osdi24-wu-bingyang.pdf"
institutions: ["pku","shanghai-ai-lab"]
primary_dimension: "scheduling"
dimensions: ["scheduling","routing"]
problems: ["Adapter merging","Replica imbalance"]
featured: false
code_url: "https://github.com/LLMServe/dLoRA-artifact"
summary: "dLoRA switches between merged and separate adapter execution and moves requests together with the adapters they need."
---

## Why it matters

If most of a queue needs one adapter, folding its update into the model avoids extra multiplications. A burst from other tenants changes that calculation. Keeping the weights merged can strand requests that would otherwise fit in the same batch.

## Core method

The engine considers two batches. One serves requests for the same adapter using merged weights. The other can combine different adapters and compute their corrections separately. [Figure 6 and Algorithm 2](https://www.usenix.org/system/files/osdi24-wu-bingyang.pdf#page=7) compare the available work and adjust the threshold for switching. A merge that costs more than one iteration saves can still pay off across a run of iterations.

At cluster scale the [migration planner](https://www.usenix.org/system/files/osdi24-wu-bingyang.pdf#page=9) considers where to place adapters as well as requests. Moving a request to a short queue is unhelpful if that replica has no room for the adapter and its request state.

## Contributions

The same adapter can be an extra matrix operation, part of the base weights or a movable object. The system revisits those choices as demand changes.

## Strengths and limitations

In the [128 model Llama 2 7B experiment](https://www.usenix.org/system/files/osdi24-wu-bingyang.pdf#page=11), dLoRA serves up to 10.6 times the throughput of the uniform vLLM allocation under the latency objective. That baseline has a static allocation. This gap includes load balancing as well as the effect of merging.

## What to improve

Replay alternating bursts for two adapters at successively shorter intervals. Compare the time spent switching against the compute saved by merged execution.

## Connections

[Punica](../punica/index.md) keeps adapter updates separate so unrelated requests can share a batch. dLoRA can temporarily sacrifice that flexibility for an adapter with a long enough queue.
