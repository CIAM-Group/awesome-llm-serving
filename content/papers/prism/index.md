---
id: prism
short_title: Prism
title: "Prism: Cost-Efficient Multi-LLM Serving via GPU Memory Ballooning"
authors:
  - Shan Yu
  - Yifan Qiao
  - Mingyuan Ma
  - Yangmin Li
  - Shuo Yang
  - Xinyuan Tong
  - Yang Wang
  - Zhiqiang Xie
  - Yuwei An
  - Shiyi Cao
  - Ke Bao
  - Deepak Vij
  - Xiaoning Ding
  - Yichen Wang
  - Qingda Lu
  - Zhong Wang
  - Gao Gao
  - Harry Xu
  - Junyi Shu
  - Jiarong Xing
  - Ying Sheng
year: 2026
date: 2026-07-01
venue: OSDI
paper_url: https://www.usenix.org/system/files/osdi26-yu-shan.pdf
code_url: https://github.com/ovg-project/kvcached
institutions: [ucla, uc-berkeley, harvard, cmu, edinburgh, intel, stanford, lmsys, bytedance, alibaba-cloud, tsinghua, novita, rice]
primary_dimension: scaling
dimensions: [scaling, memory, scheduling]
problems: ["Idle model weights", "Bursty demand across models"]
featured: false
summary: "Prism gives colocated engines a common pool of physical GPU pages so a busy model can grow its KV cache into space released by an idle one."
---

## Why it matters

A seldom used model can occupy enough GPU memory to force a busy neighbor to pause requests. Unloading it frees memory, but the next arrival for that model then pays the cost of bringing its weights back.

## Core method

Prism reserves a separate virtual address range for each engine. Its memory manager, [kvcached](https://www.usenix.org/system/files/osdi26-yu-shan.pdf#page=8), backs those addresses with physical pages on demand. A token block occupies a slot in a page sized for its model. Evicting a model releases capacity for other engines. Reactivation tightens their limits to make room for the returning weights.

When several models have waiting prompts, [Algorithm 2](https://www.usenix.org/system/files/osdi26-yu-shan.pdf#page=11) sorts them by first-token deadline. If the schedule overruns a deadline, it removes the prompt with the longest estimated prefill time from the current selection.

## Contributions

The same allocator handles model weights and KV state across engines with different token sizes. The linked repository provides this memory manager, not the entire control plane.

## Strengths and limitations

With eight models on two H100 GPUs and scaled Hyperbolic traffic, [Section 7.2](https://www.usenix.org/system/files/osdi26-yu-shan.pdf#page=12) reports up to 2.3 times the request load of MuxServe++ at 99% first-token target attainment. The comparison uses an SGLang port of MuxServe that already incorporates kvcached, so the difference cannot be attributed to the allocator alone.

## What to improve

Hold placement and admission fixed. Replay the same model bursts with static quotas and elastic pages, measuring reactivation delays as well as first-token misses for the busy neighbor.

## Connections

[PagedAttention](../vllm/index.md) maps a growing sequence to blocks inside one engine. Prism adds a second mapping so the physical memory backing those blocks can shift between engines.

[vAttention](../vattention/index.md) maps GPU pages to contiguous virtual addresses to simplify attention. Prism keeps block tables and uses a common physical pool so different engines can share capacity between weights and KV. [Method and evidence](https://www.usenix.org/system/files/osdi26-yu-shan.pdf#page=15).
