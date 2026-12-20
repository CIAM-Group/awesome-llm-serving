---
id: sara
short_title: "SARA"
title: "SARA: SLO-Aware Resource Allocation for Disaggregated Agentic LLM Services"
authors:
  - Shicong Liu
  - Xianghao Yu
  - Zhen Gao
  - Jun Zhang
year: 2026
date: 2026-09-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2609.26763v1
institutions:
  - cityu-hk
  - bit
  - hkust
primary_dimension: scaling
dimensions:
  - scaling
  - disaggregation
  - evaluation
problems:
  - Tail latency under a fixed budget
  - KV transfer queueing
featured: false
summary: "SARA prices prefill capacity, transfer bandwidth and decode capacity separately to find a request rate that meets latency targets within a budget."
---

## Why it matters

A service can afford enough GPUs for its average prompt and still miss deadlines. Long prompts queue twice, first for computation and again on the link carrying their keys and values to a decoder.

## Core method

For a proposed arrival rate, SARA estimates how many prefill instances the latency percentile requires and how much bandwidth the transfer queue needs. Decode sizing checks token time, memory, stability and whether a new request can join a batch soon enough.

[Algorithm 1](https://arxiv.org/pdf/2609.26763v1#page=10) adds the costs of those resources. If the plan fits the budget, the next trial raises demand. Otherwise it lowers demand. Bisection finds the highest rate supported by the model.

## Contributions

The planner makes bandwidth a purchasing decision. Its separate stage estimates also show where relaxing a latency limit by a small amount would save the most capacity.

## Strengths and limitations

For a seven-day Azure trace replay with Llama 3.1 8B, A100s and a modeled $35 hourly budget, [Figure 11](https://arxiv.org/pdf/2609.26763v1#page=14) reports a maximum goodput gap of 3.8% from exhaustive search with hourly replanning. This is a comparison of allocation policies under assumed prices. It does not establish the cost of repeatedly resizing a live fleet.

## What to improve

Add measured GPU startup and cache handoff delays to the replay. Compare hourly replanning and a fixed allocation on attained goodput and total billed hours.

## Connections

[DistServe](../distserve/index.md) simulates parallelism and placement plans to maximize requests per GPU under latency targets. SARA uses queue estimates to buy both device capacity and link bandwidth under a single spending limit.
