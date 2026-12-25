---
id: oras
short_title: ORAS
title: "ORAS: Opportunistic Runahead for Memory-Constrained Agent Serving"
authors:
  - Eunyeong Cho
  - Jinha Chung
  - Jehyeon Bang
  - Minsoo Rhu
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.31797v1
institutions: [kaist]
primary_dimension: scheduling
dimensions: [scheduling, memory, decoding]
problems: ["Blocked agent turns", "Incomplete GPU prefix residency"]
featured: false
summary: "ORAS lets an agent draft with a partial GPU prefix while it waits for enough memory to restore the whole history."
---

## Why it matters

An agent returns from a tool call while a long request at the front of the queue waits for GPU memory. The returning agent may need only a few new cache blocks. Even if some history is missing, it may have enough context on the GPU to propose tokens.

## Core method

At the end of a turn, ORAS backs up the full cache on the CPU. It makes the system prompt, task and recent outputs and observations [less likely to be overwritten](https://arxiv.org/pdf/2612.31797v1#page=6). A request whose entire prefix survives can skip the restoration queue if the new input fits.

A partial hit keeps its [place in the queue](https://arxiv.org/pdf/2612.31797v1#page=7). If predicted savings justify the extra batch latency, the model drafts from protected blocks and the current turn. Processing the new input and checking drafts both require full context. [Two alternating buffers](https://arxiv.org/pdf/2612.31797v1#page=8) let the GPU read one layer while it fetches the missing blocks of the next. Once the full cache fits and the request reaches the front, ordinary decoding resumes.

## Contributions

The system separates permission to do useful work from permission to restore all pages. A separate baseline admits full hits first, isolating how much waiting remains for agents with incomplete prefixes.

## Strengths and limitations

In the [SWE-bench Lite replay](https://arxiv.org/pdf/2612.31797v1#page=10) with Seed-OSS-36B on one GH200 and one new task every 100 seconds, waiting accounted for 10.6% of mean task completion time with ORAS versus 80.7% with first-come, first-served vLLM and LMCache. These are shares of time, not speedups. The [slower link experiment](https://arxiv.org/pdf/2612.31797v1#page=11) emulates PCIe by stretching transfers on the GH200.

## What to improve

Test on a native PCIe system and vary the volume of competing host transfers. Record how often the gate permits a round and how long fully resident requests pause during verification.

## Connections

[PagedAttention](../vllm/index.md) uses block tables and reference counts to share KV pages. ORAS keeps references to likely draft blocks across a tool call, then lists just those blocks and the current turn for drafting.

[Callo](../callo/index.md) drafts from invalidated history while a prefill worker repairs it. ORAS drafts from an incomplete history while waiting for space, and can check proposals before the entire cache fits on the GPU.
