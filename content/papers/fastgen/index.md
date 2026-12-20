---
id: fastgen
short_title: "DeepSpeed-FastGen"
title: "DeepSpeed-FastGen: High-throughput Text Generation for LLMs via MII and DeepSpeed-Inference"
authors: ["Connor Holmes", "Masahiro Tanaka", "Michael Wyatt", "Ammar Ahmad Awan", "Jeff Rasley", "Samyam Rajbhandari", "Reza Yazdani Aminabadi", "Heyang Qin", "Arash Bakhtiari", "Lev Kurilenko", "Yuxiong He"]
year: 2024
date: "2024-01-01"
venue: "arXiv"
paper_url: https://arxiv.org/pdf/2401.08671
code_url: https://github.com/deepspeedai/DeepSpeed-MII
institutions: [microsoft]
primary_dimension: scheduling
dimensions: [scheduling]
problems: ["Prefill interference", "Variable batch work"]
featured: false
summary: "Dynamic SplitFuse divides prompts to fit a target number of token rows, keeping mixed forward passes similar in size while streams continue decoding."
---

## Why it matters

A batch containing a single long prompt can take much longer than a batch of decoding requests. Every stream in that batch must wait for the prompt work to finish.

## Core method

[Figure 3](https://arxiv.org/pdf/2401.08671#page=5) shows the two operations behind SplitFuse. When a long prompt arrives, the engine processes part of it alongside ongoing decodes and carries the remainder forward. It can combine several short prompts and split the last one to fill the available token budget.

## Contributions

The system controls work per forward pass independently of request count. The linked DeepSpeed-MII repository provides the serving interface.

## Strengths and limitations

In the [Llama 2 70B sweep](https://arxiv.org/pdf/2401.08671#page=7) with normally distributed prompt and generation lengths on four A100 80 GB GPUs, FastGen served 1.36 requests per second versus 0.67 for vLLM at nine seconds of request latency. The comparison includes both engines' kernels, so it does not isolate chunking.

## What to improve

Within FastGen, vary the token budget while replaying the same arrivals. Plot time to first token for long prompts against the longest gap seen by each active stream.

## Connections

[Orca](../orca/index.md) changes batch membership after a forward pass. FastGen lets an admitted prompt span several such passes.
