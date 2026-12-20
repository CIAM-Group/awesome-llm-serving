---
id: "toppings"
short_title: "Toppings"
title: "Toppings: CPU-Assisted, Rank-Aware Adapter Serving for LLM Inference"
authors: ["Suyi Li","Hanfeng Lu","Tianyuan Wu","Minchen Yu","Qizhen Weng","Xusheng Chen","Yizhou Shan","Binhang Yuan","Wei Wang"]
year: 2025
date: "2025-07-01"
venue: "USENIX ATC"
paper_url: "https://www.usenix.org/system/files/atc25-li-suyi-toppings.pdf"
institutions: ["hkust","cuhk-shenzhen","teleai","huawei-cloud"]
primary_dimension: "scheduling"
dimensions: ["scheduling","memory"]
problems: ["Adapter cold starts","Rank imbalance"]
featured: false
summary: "Toppings starts a missing adapter's computation on the CPU and accounts for adapter rank when routing later requests."
---

## Why it matters

A rare adapter may be absent from GPU memory. Waiting for the entire adapter to load delays the first token even when the shared model is ready to run.

## Core method

[The loading pipeline](https://www.usenix.org/system/files/atc25-li-suyi-toppings.pdf#page=7) divides the adapter into layer groups. The CPU computes the adapter contribution for the first group while the next group loads onto the GPU. At a group boundary the server checks readiness and uses the GPU when the weights have arrived. The base model continues to run on the GPU.

The scheduler also estimates how an arrival changes the cost of each replica's batch. [Equation 2](https://www.usenix.org/system/files/atc25-li-suyi-toppings.pdf#page=9) distinguishes kernels whose cost follows the largest rank times batch size from kernels whose cost follows the sum of ranks. Equal queue lengths can therefore imply different placements.

## Contributions

Toppings uses host compute to hide adapter transfer and makes routing sensitive to the kernel that actually processes mixed ranks.

## Strengths and limitations

In the [pipeline ablation](https://www.usenix.org/system/files/atc25-li-suyi-toppings.pdf#page=13), prefill speeds up by 1.2 times at rank 128 and 1.1 times at rank 64. Those are prefill measurements. A host already busy with tokenization or other adapters may not sustain the profiled overlap.

## What to improve

Vary the number of concurrent cold adapters under a fixed CPU quota. Compare fixed layer groups against groups resized from measured load times.

## Connections

[S-LoRA](../slora/index.md) fetches adapter weights into a shared GPU pool. Toppings tackles the interval before those weights are ready by running the first adapter computations on the host.
