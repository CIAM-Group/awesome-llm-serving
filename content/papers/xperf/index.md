---
id: "xperf"
short_title: "XPerf"
title: "Benchmarking LLM Serving Systems for Agentic AI Workloads with XPerf"
authors: ["Michael Wang","Yikang Yue","Shaobo Li","Yirui Eric Zhou","Chen Wang","Jian Huang"]
year: 2026
date: "2026-06-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2608.20370"
institutions: ["uiuc","ibm-research"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scheduling"]
problems: ["Agent workload replay","Serving benchmarks"]
featured: false
summary: "XPerf replays the dependencies of agent calls so a faster serving engine can advance subsequent work without changing the task graph."
---

## Why it matters

Running the same prompt twice can lead an agent to choose a different tool or issue more model calls. Replaying requests at fixed timestamps has the opposite problem. It cannot expose the benefit of finishing an upstream call earlier.

## Core method

[Figures 5 and 6](https://arxiv.org/pdf/2608.20370#page=5) show how XPerf collects nested spans for model calls and other work, including token IDs and execution durations. It converts the spans into a graph that distinguishes steps that must wait from steps that can run in parallel.

At replay time the graph governs when the next model request becomes eligible. The target engine supplies the model latency. Recorded nonmodel work preserves delays between calls. A separate generator can change the rate of incoming user tasks without discarding the internal dependencies.

## Contributions

This makes engine comparisons repeatable at the level of a whole application request. Server queues and hardware counters can be related to the graph that produced them.

## Strengths and limitations

[Figure 8](https://arxiv.org/pdf/2608.20370#page=8) shows that even below saturation the 95th percentile request latency can reach 6.6 times the median across the tested applications. Replaying a recorded loop preserves its cost but cannot measure whether a different model would have avoided the loop.

## What to improve

Pair a fixed graph replay with live agents on the same questions. Report how much of the latency difference comes from fewer calls rather than faster calls.

## Connections

[TraceLab](../tracelab/index.md) records how tools interrupt real sessions. XPerf turns recorded dependencies into a workload that can run against a different engine.
