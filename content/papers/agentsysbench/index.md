---
id: "agentsysbench"
short_title: "AgentSysBench"
title: "From LLM Inference to Agentic Workloads: Characterization and Implications for Serving Systems"
authors: ["Chaokun Chang","Yukun Zhou","Kaihua Fu","Dakai An","Tianyu Feng","Hanfeng Lu","Sheng Yao","Pu Guo","Yinghao Yu","Yizhou Shan","Bo Li","Binhang Yuan","Wei Wang"]
year: 2026
date: "2026-08-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2608.15127"
code_url: "https://github.com/open-agent-infra/agent-sys-bench"
institutions: ["hkust","alibaba","bytedance"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scaling"]
problems: ["Agent instrumentation","Session memory"]
featured: false
summary: "AgentSysBench links model calls, retrieval, tool execution and sandbox activity to the resources that determine session latency."
---

## Why it matters

An agent can hold a sandbox in memory while waiting for an API, or spend more time transferring observations than decoding. Faster token generation may leave the main delay untouched.

## Core method

[The measurement toolkit](https://arxiv.org/pdf/2608.15127#page=5) instruments the orchestrator, proxies, sandboxes and containers. Applications that expose their internals emit operation records directly. For black box clients the framework observes interactions at the surrounding interfaces. It aligns those records with resource measurements to separate model time from external work.

A configurable workload driver changes arrivals and application inputs. The same component breakdown can then be compared across placements, including the cost of moving data between services.

## Contributions

The study identifies which resource limits a session under a particular placement, instead of assuming the bottleneck belongs to the language model.

## Strengths and limitations

In the [retrieval deployment example](https://arxiv.org/pdf/2608.15127#page=13), the vector database accounts for 47% of latency with colocated components. In the distributed run with ten concurrent requests, transfer reaches 67.5%. Placement and concurrency both matter here. The two percentages are not an isolated estimate of network overhead.

## What to improve

Run a full placement by concurrency sweep while fixing document sizes. Report the crossover at which separating retrieval from inference slows the entire session.

## Connections

[XPerf](../xperf/index.md) controls the graph of model requests for a serving comparison. AgentSysBench instruments the intervening components to explain how their resource demands change the graph's execution time.
