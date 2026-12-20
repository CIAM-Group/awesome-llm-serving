---
id: ltr
short_title: "Learning to Rank"
title: "Efficient LLM Scheduling by Learning to Rank"
authors: ["Yichao Fu", "Siqi Zhu", "Runlong Su", "Aurick Qiao", "Ion Stoica", "Hao Zhang"]
year: 2024
date: "2024-12-01"
venue: "NeurIPS"
paper_url: https://proceedings.neurips.cc/paper_files/paper/2024/file/6c8985579293e0209bdaa4f21bb1d237-Paper-Conference.pdf
code_url: https://github.com/hao-ai-lab/vllm-ltr
institutions: [ucsd, tsinghua, snowflake, uc-berkeley]
primary_dimension: scheduling
dimensions: [scheduling]
problems: ["Head-of-line blocking", "Unknown output length"]
featured: false
summary: "A learned ranker puts likely short generations first without requiring an accurate token count for each answer."
---

## Why it matters

A wrong estimate of 60 tokens instead of 40 can still put a quick answer ahead of a long essay. What matters to this scheduling decision is the order of the two jobs.

## Core method

The authors train a small model with a [listwise loss](https://proceedings.neurips.cc/paper_files/paper/2024/file/6c8985579293e0209bdaa4f21bb1d237-Paper-Conference.pdf#page=4) that rewards ordering prompts by observed response length. [Algorithm 1](https://proceedings.neurips.cc/paper_files/paper/2024/file/6c8985579293e0209bdaa4f21bb1d237-Paper-Conference.pdf#page=6) scores arrivals, sorts candidates by priority and score, then fills the next batch. A request skipped too many times receives temporary priority for a limited number of iterations.

## Contributions

The design separates prediction quality from exact length error and adds an explicit limit to how long promoted jobs retain priority.

## Strengths and limitations

In [Figure 3](https://proceedings.neurips.cc/paper_files/paper/2024/file/6c8985579293e0209bdaa4f21bb1d237-Paper-Conference.pdf#page=7), the Llama 3 runs on ShareGPT and LMSYS-Chat-1M use one A100 for 8B and eight for 70B. Ranking reduces mean latency per output token relative to first come, first served at high arrival rates. That average can mask extra waiting by long responses.

## What to improve

Change the generation limit after training. Compare ranking accuracy and tail completion time for the longest answers with and without priority promotion.

## Connections

[Orca](../orca/index.md) uses arrival order for admission. This scheduler compares predicted output ranks and uses skipped iterations to identify requests needing priority.
