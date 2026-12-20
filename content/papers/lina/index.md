---
id: "lina"
short_title: "Lina"
title: "Accelerating Distributed MoE Training and Inference with Lina"
authors: ["Jiamin Li","Yimin Jiang","Yibo Zhu","Cong Wang","Hong Xu"]
year: 2023
date: "2023-07-01"
venue: "USENIX ATC"
paper_url: "https://www.usenix.org/system/files/atc23-li-jiamin.pdf"
institutions: ["cityu-hk","bytedance","independent","cuhk"]
primary_dimension: "routing"
dimensions: ["routing","scaling"]
problems: ["Expert hot spots","All-to-all communication"]
featured: false
summary: "Lina predicts which experts a batch will need, allocates replicas early and checks the prediction after routing."
---

## Why it matters

In an expert layer, a few experts can receive most tokens. The rest of the batch still waits for the busiest device. This note covers the inference scheduler rather than the paper's separate training optimizations.

## Core method

Lina uses the experts already visited by a token to estimate its next expert choices. It adds those probabilities across the batch and allocates more devices to the predicted hot experts. Less popular experts share devices.

The [second phase](https://www.usenix.org/system/files/atc23-li-jiamin.pdf#page=8) starts once the router produces real assignments. If the leading experts differ from the prediction, the scheduler revises its allocation. Unequal message sizes let the subsequent exchange move the required tokens without padding every destination to the same length.

## Contributions

The scheduler starts work before the routing decision is final, then spends extra effort correcting consequential mistakes.

## Strengths and limitations

The [two phase ablation](https://www.usenix.org/system/files/atc23-li-jiamin.pdf#page=12) removes the correction pass. Tail inference time rises by 26.7% on the 16 expert Transformer XL configuration and 33.1% on BERT Large. The models and routing patterns matter. The study does not establish the same gains on larger decoder fleets.

## What to improve

Hold the marginal popularity of each expert fixed and shuffle transitions between layers. This isolates how much the predictor relies on repeatable paths.

## Connections

[MegaScale-Infer](../megascale-infer/index.md) also faces expert imbalance but separates attention and expert capacity. Lina reallocates expert replicas in response to the current batch.
