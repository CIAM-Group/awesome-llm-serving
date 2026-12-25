---
id: portix
short_title: Portix
title: "Portix: Efficient LLM Inference Rescheduling via Progressive KV Cache Migration"
authors: [Yu Zhao, Shihao Zhou, Boyu Liu, Zaige Fei, Han Tian, Di Chai, Dian Shen, Junxue Zhang]
year: 2026
date: 2026-12-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.31839v1
institutions: [ustc, sufe, seu]
primary_dimension: scheduling
dimensions: [scheduling, memory]
problems: ["Delayed source memory release", "Long context migration"]
featured: false
summary: "Portix moves an active request after copying its most stable high-attention KV blocks, then refills the missing history while the destination generates tokens."
---

## Why it matters

A server may need to move a long request to make space for one waiting in its queue. Even if the first request continues generating during the copy, a second request can wait several seconds for that transfer to free any memory.

## Core method

The local scheduler estimates how many blocks a move would free relative to how many it must send first. It favors requests where largely the same blocks attract attention across recent steps. [Figure 10](https://arxiv.org/pdf/2612.31839v1#page=7) illustrates the two checks: overlap of the most important blocks and change in the full attention distribution.

The source keeps decoding as it sends the selected blocks. It pauses to send the latest additions and metadata, then hands execution to the receiver. [Figure 9](https://arxiv.org/pdf/2612.31839v1#page=6) shows the remaining history moving after the handoff. The sender frees each batch of blocks as the receiver incorporates it.

## Contributions

The authors modify FlashAttention to record one ratio per block. A reverse scan recovers the attention mass of each block for migration decisions without writing the full attention matrix to memory.

## Strengths and limitations

For 32K GovReport prompts with Qwen2.5-32B on two instances of four RTX 3090s each, [Figure 11](https://arxiv.org/pdf/2612.31839v1#page=9) reports handoff in 3.06 seconds versus 18.75 seconds for Llumnix. This measures when decoding changes hands. The remaining bytes still have to move, and [generation can diverge](https://arxiv.org/pdf/2612.31839v1#page=10) while some history is missing.

## What to improve

Delay the background refill and measure how often the next token changes for migrated requests alone. Track when the system should fall back to copying the complete history.

## Connections

Portix [extends](https://arxiv.org/pdf/2612.31839v1#page=8) the migration coordinator in [Llumnix](../llumnix/index.md). Both copy blocks while the sender generates, but Llumnix waits for the full history before transferring ownership.

[PagedAttention](../vllm/index.md) separates a block's logical position from its physical location. Portix uses this mapping to [install late blocks](https://arxiv.org/pdf/2612.31839v1#page=8) at their original positions between decode steps.
