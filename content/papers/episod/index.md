---
id: episod
short_title: "Episod"
title: "Episod: KV-Cache Affinity Routing for Distributed Multi-Turn LLM Serving"
authors:
  - Hemanth HM
year: 2026
date: 2026-10-01
venue: arXiv
paper_url: https://arxiv.org/pdf/2612.22988v1
code_url: https://github.com/hemanth/episod
institutions:
  - not-listed
primary_dimension: routing
dimensions:
  - routing
  - memory
problems:
  - Cross-turn cache misses
  - Replica failover
featured: false
summary: "Episod hashes a session key or leading prompt text to a stable replica so subsequent turns have a chance to reuse local KV without tracking individual blocks."
---

## Why it matters

A second turn can repeat a long conversation verbatim. A gateway that sends it to a different worker may pay for the whole history again even if the first worker still has every block.

## Core method

The [gateway](https://arxiv.org/pdf/2612.22988v1#page=3) hashes a session identifier onto a ring of virtual nodes. Without a session header it uses leading prompt text instead. The first healthy replica clockwise from that key receives the request.

If a worker trips its circuit breaker, its successor handles the turn. That worker may need a fresh prefill. Returning there on subsequent turns creates a new opportunity for reuse without moving KV across workers.

## Contributions

The gateway can enforce affinity outside the engine. The paper reports the cost seen by a streaming client separately from an analytical estimate of multi-worker reuse.

## Strengths and limitations

With a local SmolLM2-135M server, [Table 3](https://arxiv.org/pdf/2612.22988v1#page=3) reports client first-token times of 101, 53 and 46 ms across three turns, each 1 ms above the server measurement. The four-worker comparison with round robin in Table 2 assumes a 98.2% affinity hit rate. The socket run does not measure that rate or specify GPU hardware.

## What to improve

Replay sessions on four real replicas while varying cache capacity and turn-length skew. Compare hashing with round robin on observed prefix hits, per-worker queue lengths and p99 first-token latency.

## Connections

[AIBrix](../aibrix/index.md) can route using reported prefix matches. Episod avoids tracking block residency by hashing session or prefix keys, so a local eviction can silently turn a repeat route into a miss.
