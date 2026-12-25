---
id: pelm
short_title: PELM
title: "PELM: Power Efficient On-Device LLM Inference with Speculative Decoding and Dynamic Voltage Frequency Scaling"
authors: ["Weisi Yang", "Stephen Xia"]
year: 2026
date: 2026-05-01
venue: SenSys
paper_url: https://arxiv.org/pdf/2609.09662v1
code_url: https://github.com/imec-nu/PELM
institutions: [northwestern]
primary_dimension: decoding
dimensions: [decoding, memory]
problems: ["Thermal limits during decoding", "Missing KV entries after early exits"]
featured: false
summary: "PELM chooses processor frequencies, draft length and model depth together to keep a local text stream moving within a device's thermal limits."
---

## Why it matters

Lowering the clock on a hot device can slow the stream below the user's reading speed. A second way to save energy is to change how much work the model does for each accepted token. That choice can also change the answer.

## Core method

Every 100 milliseconds, a [learned controller](https://arxiv.org/pdf/2609.09662v1#page=5) uses temperature, power, generation speed and recent speculation results to choose CPU and GPU frequencies. It also decides how many tokens the model's early layers should draft and how far through the model to run both drafting and verification.

Suppose verification stops early for one token but needs deeper layers for the next. Those layers lack keys and values for the earlier token. [Figure 4](https://arxiv.org/pdf/2609.09662v1#page=7) shows how HQCache saves the earlier token's hidden state at its exit layer. The runtime resumes there to fill the missing entries instead of starting again at layer one.

## Contributions

The controller can respond to rising temperature even when lowering frequency alone would miss the target token rate. The authors isolate the effects of clock control, self-speculation and variable verification depth in separate ablations.

## Strengths and limitations

For LayerSkip LLaMA-2-13B on a Jetson AGX Orin with high cooling, both policies completed the five-task workload at batch size one. [Table 5](https://arxiv.org/pdf/2609.09662v1#page=11) shows that allowing variable verification depth cut session energy from 66,247 to 43,724 joules versus full-depth verification in ablation A1. Average task score also fell from 16.06 to 10.73. Verification depth is only a proxy for fidelity.

## What to improve

Give each task a minimum acceptable score. Compare energy per correct answer with and without shallow verification at the same token rate.

## Connections

[SpecInfer](../specinfer/index.md) checks several continuations in one pass while preserving the full model's sampling distribution. PELM checks a sequence drafted by its own early layers. It can [stop verification early](https://arxiv.org/pdf/2609.09662v1#page=4) to save energy, which gives up that guarantee.
