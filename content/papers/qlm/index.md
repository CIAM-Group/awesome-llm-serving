---
id: qlm
short_title: "QLM"
title: "Queue Management for SLO-Oriented Large Language Model Serving"
authors: ["Archit Patke", "Dhemath Reddy", "Saurabh Jha", "Haoran Qiu", "Christian Pinto", "Chandra Narayanaswami", "Zbigniew Kalbarczyk", "Ravishankar Iyer"]
year: 2024
date: "2024-11-01"
venue: "SoCC"
paper_url: https://haoran-qiu.com/pdf/socc24-qlm.pdf
code_url: https://github.com/QLM-project/QLM
institutions: [uiuc, ibm-research]
primary_dimension: scheduling
dimensions: [scheduling, routing]
problems: ["Interactive and batch contention", "Model swapping"]
featured: false
summary: "QLM predicts which request groups will wait too long, then reorders per-instance queues and translates the new ordering into backend operations."
---

## Why it matters

An interactive question arrives while a GPU handles a batch job due in an hour. Moving the question to the front of a waiting list does little if the batch has already filled memory.

## Core method

QLM groups requests and assigns them to virtual queues associated with serving instances. Its [control loop](https://haoran-qiu.com/pdf/socc24-qlm.pdf#page=5) estimates waiting times and looks for a new ordering when it predicts a target violation. The backend can pull a group forward, evict running work with its cache preserved or switch the resident model to carry out the plan.

## Contributions

A common queue representation makes it possible to evaluate the cost of changing models alongside the delay from leaving a group in place.

## Strengths and limitations

For the mixed interactive and batch ShareGPT workload on the A10 and A100 testbed, [Figure 10](https://haoran-qiu.com/pdf/socc24-qlm.pdf#page=11) shows higher deadline attainment for Vicuna 13B under QLM than under earliest deadline first as interactive load eases. Under severe overload all policies miss targets. Queue changes cannot recover time already needed for inference.

## What to improve

Increase model loading time while holding the request trace fixed. Compare full QLM with model swapping disabled and report violations per service class.

## Connections

[Andes](../andes/index.md) considers whether to interrupt a stream using the reader's token buffer. QLM considers whether to evict work using predicted queue delay against service deadlines.
