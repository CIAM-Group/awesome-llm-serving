---
id: "energy-goodput"
short_title: "Energy and goodput"
title: "What Tokens per Second Hides: Load, Energy, and Goodput in LLM Serving on a Consumer GPU"
authors: ["Yichen Li","Zhenyu Qi","Jiajie Wang","Haotang Li","Xudong Yu","Zhihao Deng","Yutong Zhao","Sen He"]
year: 2026
date: "2026-12-01"
venue: "AIPerf 2027"
paper_url: "https://arxiv.org/pdf/2612.28002v1"
institutions: ["upenn","arizona","google","amazon-services","csulb"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scaling"]
problems: ["Energy per compliant token","Latency under load"]
featured: false
summary: "This study charges GPU energy to tokens from requests that meet both latency targets, exposing loads where raw throughput hides failed requests."
---

## Why it matters

A server can finish more tokens per second while making every user wait too long. Counting those late tokens as useful work makes overload look energy efficient.

## Core method

The authors replay fixed prompt and output lengths at different arrival rates on one GPU. The [client](https://arxiv.org/pdf/2612.28002v1#page=3) checks each request against a one second first token deadline and a ten second completion deadline. The same run energy is divided first by all output tokens, then by tokens from requests passing both tests. The second ratio has no finite value when every request misses.

## Contributions

The study repeats selected loads and changes client connection handling. This separates sensitivity to the measurement setup from the effects of changing the model.

## Strengths and limitations

In one [short prompt sweep](https://arxiv.org/pdf/2612.28002v1#page=5) on an RTX 4090 with vLLM and BF16 Qwen2.5-7B, raising the rate from 12 to 16 requests per second lowered energy per output token from 0.293 to 0.277 joules. Attainment fell from 96% to zero. Repeats at 12 requests per second did not consistently clear 95%, so that point is not a stable capacity estimate.

## What to improve

Vary prompt and response lengths independently, then check whether energy rankings change when prefix caching is enabled.

## Connections

[Smooth Goodput](../smooth-goodput/index.md) gives partial credit when a stream falls behind a reader. This study counts no tokens from a request that misses either deadline. A small miss can therefore change the reported energy cost abruptly.
