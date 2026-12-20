---
id: slai
short_title: "SLAI"
title: "Optimal Scheduling Algorithms for LLM Inference: Theory and Practice"
authors: ["Agrim Bari", "Parikshit Hegde", "Gustavo de Veciana"]
year: 2025
date: "2025-10-01"
venue: "ACM POMACS"
paper_url: https://arxiv.org/pdf/2508.01002
code_url: https://github.com/agrimUT/SLAI
institutions: [ut-austin]
primary_dimension: scheduling
dimensions: [scheduling, routing]
problems: ["Token gap deadlines", "Prompt queueing"]
featured: false
summary: "SLAI delays decode steps with time to spare and spends those slots on waiting prompts while protecting urgent streams."
---

## Why it matters

A premium stream needs its next word immediately. A slower stream can skip a batch without missing its target. Treating them alike can delay a new prompt for no benefit to the slower reader.

## Core method

SLAI derives a latest scheduling time from each stream's next token deadline. The [batch builder](https://arxiv.org/pdf/2508.01002#page=17) serves critical decode steps, allocates space to prompts in arrival or shortest-prompt order and fills leftover slots with noncritical decodes. A dynamic offset adjusts deferral with memory pressure.

## Contributions

The paper separates a throughput result for its theoretical RAD scheduler from the practical, deadline-driven policy evaluated in the serving engine.

## Strengths and limitations

For Mistral 7B on an RTX 6000 Ada with lengths sampled from OpenChat ShareGPT4 and 5% paying requests, the [high-load comparison](https://arxiv.org/pdf/2508.01002#page=21) lowers median time to first token from 1.5 seconds with arrival-order Sarathi-Serve to 0.7 seconds with dynamic-offset SLAI. Shortest-prompt ordering contributes to this difference alongside deferral.

## What to improve

Fix the prompt order and sweep the fraction of tight deadlines. Record when deferring flexible streams stops helping and how their longest token gaps change.

## Connections

[Sarathi-Serve](../sarathi-serve/index.md) normally advances every active decode in a batch. SLAI keeps chunked prefill but can defer a decode that still has slack.
