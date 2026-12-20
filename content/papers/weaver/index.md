---
id: "weaver"
short_title: "Weaver"
title: "Weaver: Efficient Multi-LLM Serving with Attention Offloading"
authors: ["Shiwei Gao","Qing Wang","Shaoxun Zeng","Youyou Lu","Jiwu Shu"]
year: 2025
date: "2025-07-01"
venue: "USENIX ATC"
paper_url: "https://www.usenix.org/system/files/atc25-gao.pdf"
institutions: ["tsinghua"]
primary_dimension: "scheduling"
dimensions: ["scheduling","memory"]
problems: ["Attention offloading","Operator interference"]
featured: false
summary: "Weaver lends GPU capacity from lightly loaded models to a busy model by moving attention work and its cache."
---

## Why it matters

A model with many active conversations runs out of space for KV state. Another GPU might have room for that state but lack enough free memory for another complete model replica.

## Core method

Weaver keeps the weight dependent projections on the original GPU. A second GPU stores the offloaded sequences' KV state and computes attention. The sender posts inputs and advances a task counter. The receiver notices the new task, executes attention and signals completion after writing back its result.

An attention task can still wait behind a long operator of the receiver's own model. [Algorithm 1](https://www.usenix.org/system/files/atc25-gao.pdf#page=6) estimates that wait, repeatedly splits the longest eligible operator and stops when the waiting target is met. The aim is to create opportunities to serve remote work without fragmenting every local operation.

## Contributions

The unit of sharing is an attention computation with its state, not a model replica. The receiver controls when remote tasks interrupt its own workload.

## Strengths and limitations

On the [A100 experiment in Figure 6](https://www.usenix.org/system/files/atc25-gao.pdf#page=8), with the cold model fixed at one request per second, Weaver reaches up to 42% more maximum throughput than MuxServe. That comparison leaves the cold model relatively idle. Offloading also introduces synchronization and transfer costs.

## What to improve

Raise the receiving model's arrival rate during generation. Track its tail latency and identify a load threshold for stopping new offloads.

## Connections

[MuxServe](../muxserve/index.md) places model weights together to share a GPU. Weaver keeps weights apart and shares the capacity needed for attention.
