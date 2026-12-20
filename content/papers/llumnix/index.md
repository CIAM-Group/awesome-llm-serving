---
id: "llumnix"
short_title: "Llumnix"
title: "Llumnix: Dynamic Scheduling for Large Language Model Serving"
authors: ["Biao Sun","Ziming Huang","Hanyu Zhao","Wencong Xiao","Xinyi Zhang","Yong Li","Wei Lin"]
year: 2024
date: "2024-07-01"
venue: "OSDI"
paper_url: "https://www.usenix.org/system/files/osdi24-sun-biao.pdf"
code_url: "https://github.com/alibaba/llm-scheduling-artifact"
institutions: ["alibaba"]
primary_dimension: "scheduling"
dimensions: ["scheduling","routing","scaling","memory"]
problems: ["Live request migration","Priority scheduling"]
featured: false
summary: "Llumnix moves active requests between replicas by copying the KV cache in stages while decoding continues."
---

## Why it matters

A balanced queue at admission can become badly skewed when one replica generates several long answers. Sending new traffic elsewhere leaves the existing requests competing for the same memory and decode steps.

## Core method

Llumnix reassigns requests already generating tokens. A global scheduler compares instance loads and arranges migrations. Local schedulers handle requests and transfers. The virtual usage policy represents memory pressure and priority requirements in a common load estimate, allowing a busy replica to shed work.

The key observation in [Section 4.2](https://www.usenix.org/system/files/osdi24-sun-biao.pdf#page=7) is that completed KV blocks stay unchanged. The sender copies existing blocks while decoding continues, then transfers the smaller remainder during a brief pause. Before each stage the receiver reserves space. A failed reservation or a request finishing during transfer triggers cleanup. The implementation packs scattered blocks into a contiguous buffer to avoid sending thousands of small messages.

## Contributions

- Allows placement to change after a request has started.
- Uses the same migration mechanism for balancing, priority isolation and draining replicas.

## Strengths and limitations

In the [two-instance experiment](https://www.usenix.org/system/files/osdi24-sun-biao.pdf#page=11), downtime stayed near 20 to 30 ms across the tested lengths. This measures the pause experienced by a migrating request. The bulk copy consumes bandwidth while tokens are still being generated. Transfers finished in two stages on the test network, an important condition for interpreting the result.

## What to improve

Throttle the link and migrate several long requests together. Measure transfer completion time, service pauses and how often destination reservations fail.

## Connections

Llumnix builds on [vLLM](../vllm/index.md) and uses its physical KV blocks as migration units. [DistServe](../distserve/index.md) also transfers request state, at a planned boundary between prefill and decoding.
