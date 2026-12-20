---
id: fairway
short_title: "Fairway"
title: "Fairway: Load-Aware KV Cache Reuse for LLM Prefill Scheduling"
authors:
  - Hamidreza Alikhani
  - Nazmul Takbir
  - Matin Khajavi
  - Rajat Bhattacharjya
  - Sangeetha Abdu Jyothi
  - Nikil Dutt
year: 2026
date: 2026-11-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2611.02082v1
institutions:
  - uc-irvine
  - apiphany
primary_dimension: scheduling
dimensions:
  - scheduling
  - memory
problems:
  - Starvation of uncached prompts
  - Bursty prefix reuse
featured: false
summary: "Fairway merges a reuse ranking and arrival order using uncached work so a flood of cheap cache hits cannot indefinitely displace older prompts."
---

## Why it matters

A burst of questions about a popular filing can keep outranking the first question about a new company. The many hits make median latency look good even as one miss waits through the burst.

## Core method

Before each step [Algorithm 1](https://arxiv.org/pdf/2611.02082v1#page=6) refreshes prefix hits and gives each prompt two positions. The fast order adds cached tokens per uncached token to waiting time divided by a size-dependent deadline. The fair order uses arrival time.

The scheduler chooses the next unplaced request from the lane with the smaller accumulated work charge. It charges the fast lane four times the uncached token count by default. Cheap hits can pass together, but their charges accumulate until the oldest request wins.

## Contributions

Charging tokens instead of counting requests makes the amount of overtaking depend on actual misses. The evaluation checks the worst wait as well as the 99th percentile for signs of starvation.

## Strengths and limitations

In the spike windows of two SEC filing traces, [Section 5.2](https://arxiv.org/pdf/2611.02082v1#page=9) reports median first-token latency of 0.82 s for Fairway versus 5.1 to 5.9 s in arrival order. Llama-3.1-8B ran on one A6000 with a single output token per request. This isolates prefill but leaves interference with long decodes untested.

## What to improve

Repeat the topic shift with active streams sharing the GPU. Sweep the lane weight and measure the worst wait for a full miss alongside p99 gaps for existing streams.

## Connections

[SGLang](../sglang/index.md) prioritizes long prefix matches before their pages disappear. Fairway weighs the work left after a match and merges that ranking with arrival order to limit how long misses wait.
