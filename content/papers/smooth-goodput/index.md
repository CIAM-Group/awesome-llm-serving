---
id: "smooth-goodput"
short_title: "Smooth Goodput"
title: "Revisiting Service Level Objectives and System Level Metrics in Large Language Model Serving"
authors: ["Zhibin Wang","Shipeng Li","Yuhang Zhou","Xue Li","Zhonghui Zhang","Nguyen Cam-Tu","Rong Gu","Chen Tian","Guihai Chen","Sheng Zhong"]
year: 2024
date: "2024-10-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2410.14257"
institutions: ["nju","alibaba"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scheduling"]
problems: ["Streaming latency","Goodput metrics"]
featured: false
summary: "Smooth goodput scores a stream by the time a reader runs out of available tokens rather than by a single pass or fail threshold."
---

## Why it matters

A server can hold back a token so that its gap to the following token looks smaller. An overloaded server can also discard requests that are already late. A metric that rewards either choice may favor a worse service.

## Core method

The authors put every token on a common time axis. Its deadline depends on position and an assumed reading rate rather than the release time of the previous token. A burst of early tokens gives the reader a buffer. A later gap counts only once that buffer is exhausted.

[Section 4.3](https://arxiv.org/pdf/2410.14257#page=7) uses the largest accumulated lag behind the reference schedule to quantify idle time. It converts the wait into a per request benefit and sums benefits per unit time. A slightly late response can still contribute instead of dropping abruptly to zero.

## Contributions

The metric links token delivery to system throughput and exposes ways in which a binary service objective can reward withholding useful output.

## Strengths and limitations

[Figures 5 and 6](https://arxiv.org/pdf/2410.14257#page=8) replay ShareGPT on vLLM. Larger batches raise throughput while users wait longer. The authors illustrate the resulting tradeoff with a reading speed of five tokens per second. That assumption does not describe a program waiting for a complete JSON object.

## What to improve

Compare the ranking of two schedulers under measured reading speeds, then repeat for a client that acts only after the last token.

## Connections

[DistServe](../distserve/index.md) optimizes the rate of requests meeting both latency thresholds. Smooth goodput instead asks how much time the reader actually waits when a response crosses a threshold. [Section 4.3](https://arxiv.org/pdf/2410.14257#page=7) contrasts the maximum lag with the average token delay used by [Andes](../andes/index.md).
