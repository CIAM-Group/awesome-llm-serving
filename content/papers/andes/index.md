---
id: andes
short_title: "Andes"
title: "Andes: Defining and Enhancing Quality-of-Experience in LLM-Based Text Streaming Services"
authors: ["Jiachen Liu", "Jae-Won Chung", "Zhiyu Wu", "Fan Lai", "Myungjin Lee", "Mosharaf Chowdhury"]
year: 2024
date: "2024-04-01"
venue: "arXiv"
paper_url: https://arxiv.org/pdf/2404.16283
institutions: [michigan, uiuc, cisco]
primary_dimension: scheduling
dimensions: [scheduling, evaluation]
problems: ["Streaming stalls", "Preemption overhead"]
featured: false
summary: "Andes shifts GPU time from streams that have generated ahead of their readers to requests at risk of keeping people waiting."
---

## Why it matters

A chat service may deliver a paragraph faster than a reader can consume it while the next user still waits for a first word. Average generation speed misses that imbalance.

## Core method

Andes compares delivered tokens with a timeline defined by an initial wait and a consumption speed. The [scheduler](https://arxiv.org/pdf/2404.16283#page=6) estimates how much serving a request now would improve its score at a candidate batch size. It weighs that gain against resource use and [checks preemption costs](https://arxiv.org/pdf/2404.16283#page=8) before swapping requests. The client buffers surplus tokens to smooth short pauses.

## Contributions

The paper ties the decision to interrupt a stream to how much text the user already has available to read.

## Strengths and limitations

In the one-hour BurstGPT replay with ShareGPT conversations and [Phi-3.5-MoE on eight A100s](https://arxiv.org/pdf/2404.16283#page=3), [Figure 11](https://arxiv.org/pdf/2404.16283#page=10) reports that 97% of requests reached a quality-of-experience score of at least 0.95 under Andes versus 75% under vLLM. That score measures delivery against an assumed reading pace, not observed satisfaction.

## What to improve

Replay reading traces with pauses and skimming. Compare a fixed consumption speed with one adapted from scrolling, recording visible stalls and excess buffered tokens.

## Connections

[Orca](../orca/index.md) admits requests in arrival order. Andes can interrupt an older stream when its buffered tokens make that interruption less costly.
