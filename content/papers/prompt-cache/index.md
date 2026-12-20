---
id: prompt-cache
short_title: "Prompt Cache"
title: "Prompt Cache: Modular Attention Reuse for Low-Latency Inference"
authors: ["In Gim", "Guojun Chen", "Seung-seob Lee", "Nikhil Sarda", "Anurag Khandelwal", "Lin Zhong"]
year: 2024
date: "2024-05-01"
venue: "MLSys"
paper_url: https://arxiv.org/pdf/2311.04934
code_url: https://github.com/yale-sys/prompt-cache
institutions: [yale, google]
primary_dimension: memory
dimensions: [memory]
problems: ["Repeated prompt modules", "Position-sensitive reuse"]
featured: false
summary: "Prompt Cache assigns reusable prompt modules fixed position ranges so a request can assemble cached attention states even when it omits earlier modules."
---

## Why it matters

A travel assistant might combine the same itinerary instructions with a different choice of city guides each time. Matching from the beginning of the text cannot recover a common guide after the first differing selection.

## Core method

In [Figure 2](https://arxiv.org/pdf/2311.04934#page=4) a schema declares modules and parameter slots. The service precomputes keys and values for module text. A request selects the modules it needs, supplies parameter values and adds its own question. Fixed position IDs let the engine reuse modules even when an omitted section leaves a gap.

## Contributions

The schema turns recurring text into an explicit cache unit. Independently encoded modules can be combined without storing every possible prompt as a separate entry.

## Strengths and limitations

For Llama 7B on eight LongBench datasets, [Figure 3](https://arxiv.org/pdf/2311.04934#page=8) reports first-token speedups over uncached execution of 5× to 10× with GPU-resident modules and 1.5× to 3× with host storage across RTX 4090, A40 and A100 GPUs. Independently encoded modules cannot attend to one another during precomputation, a risk for interdependent passages.

## What to improve

Compare independent and jointly cached modules on questions whose evidence spans two passages. Report answer quality and cache bytes per distinct prompt.

## Connections

[SGLang](../sglang/index.md) finds exact token prefixes dynamically. Prompt Cache can reuse text beyond the first mismatch but asks the application to declare modules in advance.
