---
id: hydraserve
short_title: HydraServe
title: "HydraServe: Minimizing Cold Start Latency for Serverless LLM Serving in Public Clouds"
authors:
  - Chiheng Lou
  - Sheng Qi
  - Chao Jin
  - Dapeng Nie
  - Haoran Yang
  - Yu Ding
  - Xuanzhe Liu
  - Xin Jin
year: 2026
date: 2026-05-01
venue: NSDI
paper_url: https://www.usenix.org/system/files/nsdi26-lou.pdf
code_url: https://github.com/LLMServe/hydraserve
institutions: [pku, alibaba]
primary_dimension: scaling
dimensions: [scaling, scheduling]
problems: ["Cold model startup", "Concurrent weight downloads"]
featured: false
summary: "HydraServe loads disjoint model stages on several workers in parallel, then can consolidate the temporary pipeline once a full replica is ready."
---

## Why it matters

A GPU can be free while a request is still waiting for weights to cross the network. Starting several models on that server at once also stretches the download time of every startup already in progress.

## Core method

HydraServe chooses a pipeline width that balances time to the first token against later communication between stages. For each candidate server, [Section 4.2](https://www.usenix.org/system/files/nsdi26-lou.pdf#page=7) checks whether sharing the link would still let existing downloads finish by their deadlines. The chosen workers fetch separate model partitions and can start inference together.

If demand subsides, one worker fetches the missing weights in the background. Active requests and their KV state move there before the temporary workers leave. During a burst, each worker can instead fill in its missing weights and become a full replica.

## Contributions

The startup pipeline can serve before any one worker holds the whole model. [Section 6.1](https://www.usenix.org/system/files/nsdi26-lou.pdf#page=9) describes how to turn that temporary capacity into either one endpoint or several.

## Strengths and limitations

In the [four-worker cold-start test](https://www.usenix.org/system/files/nsdi26-lou.pdf#page=10) on A10 and V100 servers with 16 Gbps links, HydraServe reduced time to first token by factors of 1.7 to 3.1 against ServerlessLLM across the evaluated models, including OPT and Llama 2. Each model could ultimately fit on a single GPU. Consolidation has different constraints for larger models.

## What to improve

Cap aggregate storage bandwidth while increasing simultaneous cold starts. Compare single-worker loading and temporary pipelines on first-token misses and total GPU-seconds per request.

## Connections

[ServerlessLLM](../serverlessllm/index.md) favors workers near cached checkpoints. HydraServe can use several server links to fetch separate stages for a cold request, at the cost of temporarily coordinating those workers.
