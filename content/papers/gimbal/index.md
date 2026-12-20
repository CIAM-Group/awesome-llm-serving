---
id: gimbal
short_title: "Gimbal"
title: "Coordinated Scheduling for MoE LLM Serving"
authors:
  - Yifan Sun
  - Zhexiang Zhang
  - Jiantong Jiang
  - Gholamreza Haffari
  - Minxian Xu
  - Feng Liu
  - Rajkumar Buyya
  - Adel N. Toosi
year: 2026
date: 2026-06-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2606.15177v1
institutions:
  - melbourne
  - monash
  - siat
primary_dimension: routing
dimensions:
  - routing
  - scheduling
problems:
  - Hidden expert congestion
  - Source-dependent token traffic
featured: false
summary: "Gimbal uses expert congestion to route incoming requests and records where tokens originate to guide subsequent expert placement."
---

## Why it matters

An engine can have few requests waiting and still be a poor destination. Its current tokens may all need one overloaded expert. Moving that expert without knowing where its inputs originate can also increase traffic.

## Core method

Gimbal collects remaining prompt work, queued tokens, KV use and expert pressure. It sends an arrival to the engine with the lowest combined pressure. A local queue favors short prefill work while raising the priority of older requests.

The [runtime profiler](https://arxiv.org/pdf/2606.15177v1#page=5) also records a matrix for each layer. Its rows identify source engines and its columns identify experts. A placement heuristic uses this traffic together with total activations to weigh balancing compute against communication and the cost of changing placements.

## Contributions

The system feeds measurements in both directions. Dispatch sees the load of the experts its engine depends on, while placement sees the source distribution hidden by aggregate expert counts.

## Strengths and limitations

On five BurstGPT length distributions, [Figure 9](https://arxiv.org/pdf/2606.15177v1#page=11) reports Qwen3-30B-A3B mean first-token latency 42.9% below vLLM and mean time per output token 33.3% lower. The setup used two data-parallel engines on four H100s in one server. It does not test the same placement costs across slower links between machines.

## What to improve

Split the engines across nodes and vary which one generates a hot expert’s traffic. Compare placement with and without source statistics on remote bytes, expert moves and p99 first-token latency.

## Connections

[AIBrix](../aibrix/index.md) can send a request to the replica with the least KV usage. Gimbal combines that signal with pending token work and pressure on the underlying experts, at the cost of collecting finer-grained feedback.
