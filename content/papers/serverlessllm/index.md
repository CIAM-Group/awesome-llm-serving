---
id: "serverlessllm"
short_title: "ServerlessLLM"
title: "ServerlessLLM: Low-Latency Serverless Inference for Large Language Models"
authors: ["Yao Fu","Leyang Xue","Yeqi Huang","Andrei-Octavian Brabete","Dmitrii Ustiugov","Yuvraj Patel","Luo Mai"]
year: 2024
date: "2024-07-01"
venue: "OSDI"
paper_url: "https://www.usenix.org/system/files/osdi24-fu.pdf"
code_url: "https://github.com/ServerlessLLM/ServerlessLLM"
institutions: ["edinburgh","ntu-sg"]
primary_dimension: "scaling"
dimensions: ["scaling","routing","memory"]
problems: ["Cold starts","Live migration"]
featured: false
summary: "ServerlessLLM chooses where to start a model by weighing checkpoint locality against the cost of moving ongoing generation."
---

## Why it matters

The first free GPU may sit across the network from a large checkpoint. A busy server with a local copy can be faster if its running request can move elsewhere cheaply.

## Core method

The loader stores tensors in a layout suited to sequential reads. [Figure 2](https://www.usenix.org/system/files/osdi24-fu.pdf#page=6) follows chunks from storage through host buffers to GPU memory. Direct reads and pinned host memory allow stages of the copy to overlap.

The scheduler estimates when each server could finish loading the requested model. To free a GPU close to a checkpoint, it can [migrate a running generation](https://www.usenix.org/system/files/osdi24-fu.pdf#page=8). The destination reconstructs the cache from the token history while the source keeps generating. Once the destination catches up, a short final handoff transfers the remaining tokens.

## Contributions

The system makes model loading and request migration parts of one placement decision. It can trade spare compute on another GPU for less checkpoint traffic.

## Strengths and limitations

The [small checkpoint test](https://www.usenix.org/system/files/osdi24-fu.pdf#page=11) loads a 1 GB rank 32 adapter in 83.5 ms versus 370 ms with Safetensors. This isolates the loader. It does not include the time to replay a long conversation or wait for a destination GPU.

## What to improve

Sweep history length and interconnect bandwidth to find when sending KV blocks becomes faster than replaying tokens.

## Connections

[Llumnix](../llumnix/index.md) transfers completed KV blocks while decoding continues. ServerlessLLM sends token history and spends destination compute rebuilding those blocks.
