---
id: agentix
short_title: Agentix
title: "Agentix: An Efficient Serving Engine for LLM Agents as General Programs"
authors:
  - Michael Luo
  - Xiaoxiang Shi
  - Colin Cai
  - Tianjun Zhang
  - Justin Wong
  - Yichuan Wang
  - Chi Wang
  - Yanping Huang
  - Zhifeng Chen
  - Joseph E. Gonzalez
  - Ion Stoica
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-luo.pdf
institutions: [uc-berkeley, google-deepmind, sjtu]
primary_dimension: scheduling
dimensions: [scheduling, routing]
problems: ["Agent program completion time", "Parallel call stragglers"]
featured: false
summary: "Agentix assigns priority from service already received by an agent program so that a chain of calls does not restart its scheduling history at every turn."
---

## Why it matters

A search agent fans out into several calls and waits for every result before choosing its next action. A scheduler that completes many unrelated short calls can leave one branch stranded and delay the entire program.

## Core method

A session gives the engine a program ID. For a sequential program, the process table accumulates the runtime of completed calls. A new call from a program with less accumulated service gets priority.

For parallel calls, adding every sibling’s runtime would charge the program for work done simultaneously. [Section 4.2.1](https://www.usenix.org/system/files/nsdi26-luo.pdf#page=8) instead tracks the longest observed path. Calls inherit a common estimate and a completion updates it only if it extends that path. This groups sibling calls without requiring a complete dependency graph in advance.

## Contributions

Agentix carries service information across calls and uses it to coordinate preemption. Its evaluation measures latency over the whole program as well as the behavior of individual serving engines.

## Strengths and limitations

In the [single-engine LATS experiments](https://www.usenix.org/system/files/nsdi26-luo.pdf#page=11) with Llama 3.1 8B and 70B and Falcon-180B on A100 GPUs, the authors report 2.5 times the program throughput of a call-level feedback queue. The latency curves normalize program response time by generated tokens. A program with many parallel outputs can look efficient by that measure while still taking a long time to finish.

## What to improve

Hold the total generated tokens fixed while varying branch count. Compare wall-clock time to the final join and the time between the first and last branch completions.

## Connections

[FastServe](../fastserve/index.md) adjusts priority as one request uses its time slices. Agentix carries a program’s history into new calls, including parallel calls that unblock the same next step.
