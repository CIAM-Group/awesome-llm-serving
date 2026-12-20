---
id: "cachegen"
short_title: "CacheGen"
title: "CacheGen: KV Cache Compression and Streaming for Fast Large Language Model Serving"
authors: ["Yuhan Liu","Hanchen Li","Yihua Cheng","Siddhant Ray","Yuyang Huang","Qizheng Zhang","Kuntai Du","Jiayi Yao","Shan Lu","Ganesh Ananthanarayanan","Michael Maire","Henry Hoffmann","Ari Holtzman","Junchen Jiang"]
year: 2024
date: "2024-08-01"
venue: "SIGCOMM"
paper_url: "https://arxiv.org/pdf/2310.07240v6"
code_url: "https://github.com/UChi-JCL/CacheGen"
institutions: ["uchicago","stanford","microsoft"]
primary_dimension: "memory"
dimensions: ["memory","disaggregation"]
problems: ["Remote context loading","KV compression"]
featured: false
summary: "CacheGen varies the representation of each context chunk to trade KV transfer time against recomputation and quality loss."
---

## Why it matters

A stored document can spare the GPU a long prefill. Fetching all of its key and value tensors over a slow network may take longer than sending the text and processing it again.

## Core method

CacheGen exploits similarity between nearby tokens. It keeps an anchor within each group and encodes differences relative to that anchor. Quantization precision depends on sensitivity to loss. Arithmetic coding then exploits the distribution of symbols for each layer and channel. This last step compresses the quantized values without introducing further error.

Before requests arrive, the encoder prepares multiple representations of consecutive chunks of the document's KV state. During a request, [the streaming policy](https://arxiv.org/pdf/2310.07240v6#page=6) estimates bandwidth from the preceding transfer and selects a representation that fits the time budget. It can also send text for a chunk and have the model compute its state using the preceding prefix.

## Contributions

- Separates expensive offline encoding from a per-request quality decision.
- Allows the representation to change during a context transfer as available bandwidth varies.

## Strengths and limitations

In [Section 7.2](https://arxiv.org/pdf/2310.07240v6#page=9), the authors report a 3.2 to 3.7 times speedup for time to first token against their default quantization baseline. Against 8-bit quantization the range is 1.67 to 1.81. These figures depend on the baseline and network. Storing multiple versions costs capacity, and aggressive quantization can change answers.

## What to improve

Compare the storage and encoding cost per cache hit across document popularity levels. Test quality on prompts where a single rare detail determines the answer.

## Connections

[Mooncake](../mooncake/index.md) decides whether a cached prefix is worth fetching given queue and transfer delays. CacheGen changes how many bytes must travel once a context is selected.
