---
id: infinilora
short_title: "InfiniLoRA"
title: "InfiniLoRA: Disaggregated Multi-LoRA Serving for Large Language Models"
authors:
  - Hongyu Chen
  - Letian Ruan
  - Zilin Xu
  - Yuchen Li
  - Xinyu Chen
  - Bingsheng He
  - Jingwen Leng
  - Jieru Zhao
  - Shixuan Sun
  - Minyi Guo
year: 2026
date: 2026-09-01
venue: SIGOPS ATC
paper_url: https://arxiv.org/pdf/2604.07173v2
institutions:
  - sjtu
  - bytedance
  - smu
  - hkust-gz
  - nus
primary_dimension: disaggregation
dimensions:
  - disaggregation
  - scaling
problems:
  - Adapter memory competing with KV
  - Cross-node LoRA execution
featured: false
summary: "InfiniLoRA assigns adapter storage and computation to shared GPUs so new adapter capacity does not require another copy of the base model."
---

## Why it matters

Each tenant may need a different low-rank update for many experts. On a busy mixture-of-experts server, keeping all those updates beside the base model leaves less room for active sequences. Loading a missing update delays the first token.

## Core method

The base worker sends activations to a shared LoRA server while computing its own matrix products. The server applies the selected adapter and returns its contribution. [Figure 6](https://arxiv.org/pdf/2604.07173v2#page=5) shows the synchronization points: gate and up projections must incorporate their updates before the nonlinearity, then the down projection repeats the exchange.

A provisioning step divides the GPU budget between base instances and adapter workers. The scheduler can prefetch an adapter before its first layer runs. GPU-initiated transfers help keep the remaining communication inside the window of base computation.

## Contributions

The design can add adapter memory without replicating base weights. The evaluation measures both overall latency under load and how many individual adapters meet their service targets.

## Strengths and limitations

With BurstGPT length pairs and Zipf-distributed adapter demand, [Section 6.2](https://arxiv.org/pdf/2604.07173v2#page=11) reports an average 3.05 times the serviceable request rate of the vLLM S-LoRA baseline across five MoE configurations. Runs used eight or sixteen Hopper GPUs and targets of 250 ms p95 first-token latency and 100 ms mean output-token time. The weights were randomly initialized, so this tests execution cost, not trained routing patterns or answer quality.

## What to improve

Replay the same adapter requests with trained experts and vary link bandwidth. Compare the remote and colocated designs on exposed synchronization time and deadline misses for rare adapters.

## Connections

[S-LoRA](../slora/index.md) manages adapter weights and KV storage together on the serving GPUs. InfiniLoRA gives adapters separate GPUs, exchanging activation traffic at each adapted layer for independently provisioned adapter memory.

InfiniLoRA adapts the segmented gather operation from [Punica](../punica/index.md) to a dedicated adapter service. It changes the orientation of the multiply to better fit GPU matrix instructions. [Method and evidence](https://arxiv.org/pdf/2604.07173v2#page=9).
