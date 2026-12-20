---
id: "tracelab"
short_title: "TraceLab"
title: "TraceLab: Characterizing Coding Agent Workloads for LLM Serving"
authors: ["Kan Zhu","Mathew Jacob","Chenxi Ma","Yi Pan","Stephanie Wang","Arvind Krishnamurthy","Baris Kasikci"]
year: 2026
date: "2026-06-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2606.30560"
code_url: "https://github.com/uw-syfi/TraceLab"
institutions: ["washington","wuhan-tech","sjtu"]
primary_dimension: "evaluation"
dimensions: ["evaluation","memory"]
problems: ["Coding agent traces","Tool delays"]
featured: false
summary: "TraceLab distinguishes pauses for human input from pauses for tools when measuring prefix reuse in coding sessions."
---

## Why it matters

One coding session can issue hundreds of model calls. A server reclaiming memory sees an idle prefix after each call. Whether that prefix will be useful again depends on what the agent is waiting for.

## Core method

[Sections 3 and 4](https://arxiv.org/pdf/2606.30560#page=3) reconstruct a hierarchy of sessions, requests, model steps and tool calls from Claude Code and Codex event logs. The pipeline aligns each provider's notion of cached input and newly appended text before comparing token counts. The shared data retain timing and lengths rather than raw code.

The authors then split steps according to whether a user message or a tool result triggered them. They vary how long an idle prefix would be retained and [estimate the tradeoff](https://arxiv.org/pdf/2606.30560#page=14) between suspended KV storage and repeated prefill.

## Contributions

The trace connects application events to cache behavior. A timeout study can now distinguish waiting on a developer from waiting on a command.

## Strengths and limitations

[Table 11](https://arxiv.org/pdf/2606.30560#page=12) reports a token weighted prefix hit rate of 97.5% after tool results and 84.4% for user initiated steps. These are observations from the recorded developers and providers. They do not establish how either provider implements eviction.

## What to improve

Replay both classes under a fixed memory budget. Compare a common timeout with a policy that uses the event type to decide which prefix to keep.

## Connections

[BurstGPT](../burstgpt/index.md) measures gaps between conversation turns. TraceLab distinguishes the source of each gap, which changes how a cache policy should interpret inactivity.
