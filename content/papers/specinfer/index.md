---
id: "specinfer"
short_title: "SpecInfer"
title: "SpecInfer: Accelerating Large Language Model Serving with Tree-based Speculative Inference and Verification"
authors: ["Xupeng Miao","Gabriele Oliaro","Zhihao Zhang","Xinhao Cheng","Zeyu Wang","Zhengxin Zhang","Rae Ying Yee Wong","Alan Zhu","Lijie Yang","Xiaoxiang Shi","Chunan Shi","Zhuoming Chen","Daiyaan Arfeen","Reyna Abhyankar","Zhihao Jia"]
year: 2024
date: "2024-04-01"
venue: "ASPLOS"
paper_url: "https://arxiv.org/pdf/2305.09781v4"
code_url: "https://github.com/flexflow/FlexFlow"
institutions: ["cmu","tsinghua","stanford","sjtu","pku","ucsd"]
primary_dimension: "decoding"
dimensions: ["decoding","scheduling"]
problems: ["Speculative decoding","Tree verification"]
featured: false
summary: "SpecInfer checks a tree of proposed continuations in one target model pass and combines verification across requests."
---

## Why it matters

For a small batch, reading model weights can take longer than computing the next token. A draft model can propose several tokens to verify together. With a single draft sequence, an early error makes every later guess useless.

## Core method

SpecInfer can merge proposals from several small models or expand promising branches from one. Two continuations that start with the same tokens share the corresponding nodes. The large model processes the flattened tree in parallel. A [tree mask](https://arxiv.org/pdf/2305.09781v4#page=7) lets each node attend to its own history while preventing it from reading a sibling's guesses.

Under greedy decoding, the verifier follows the path that agrees with the target model until it needs a token outside the tree. For stochastic decoding, the paper derives a sampling correction that preserves the target distribution. After verification the runtime updates request state, returns completed results and admits new work for the next round.

## Contributions

- Combines branching proposals with a single verification pass over shared nodes.
- Separates the correctness of sampling from the performance of the draft models.

## Strengths and limitations

The [distributed tests](https://arxiv.org/pdf/2305.09781v4#page=11) report a further 1.2 to 1.5 times speedup over sequence speculation. Gains over incremental decoding shrink as concurrency increases. A busy GPU has less spare capacity for verifying speculative branches. The offloading experiments address a different constraint, the cost of moving weights from CPU memory.

## What to improve

Vary tree width with queue depth. Report accepted tokens per verifier pass alongside tail latency for other requests sharing the GPU.

## Connections

SpecInfer explicitly adapts [Orca](../orca/index.md) in Section 5. It still reconsiders the batch after each iteration, but a request can now advance by multiple verified tokens.
