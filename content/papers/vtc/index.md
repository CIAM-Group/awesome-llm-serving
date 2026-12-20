---
id: vtc
short_title: "VTC"
title: "Fairness in Serving Large Language Models"
authors: ["Ying Sheng", "Shiyi Cao", "Dacheng Li", "Banghua Zhu", "Zhuohan Li", "Danyang Zhuo", "Joseph E. Gonzalez", "Ion Stoica"]
year: 2024
date: "2024-07-01"
venue: "OSDI"
paper_url: https://www.usenix.org/system/files/osdi24-sheng.pdf
code_url: https://github.com/Ying1123/VTC-artifact
institutions: [uc-berkeley, stanford, duke]
primary_dimension: scheduling
dimensions: [scheduling]
problems: ["Tenant fairness", "Unknown response length"]
featured: false
summary: "VTC charges clients for prompt and generated tokens as work occurs and gives the least served waiting client priority on admission."
---

## Why it matters

Two customers can submit the same number of requests yet consume very different amounts of service. The answer length is unknown at admission, so a request counter misses much of the work.

## Core method

[Algorithm 2](https://www.usenix.org/system/files/osdi24-sheng.pdf#page=7) gives each client a virtual token counter. The scheduler chooses a waiting client with the smallest counter, charges input tokens when a request enters and charges output tokens after each decode step. Separate weights set the relative price of the two. A returning client's counter is raised when necessary so that idle time does not accumulate credit.

## Contributions

VTC bounds the difference in weighted service between continuously backlogged clients while allowing the batch to change size.

## Strengths and limitations

With two overloaded clients sending equal-length requests at different rates to Llama 2 7B on an A10G, [Figure 3](https://www.usenix.org/system/files/osdi24-sheng.pdf#page=11) shows closely matched service under VTC. Arrival order favors the faster sender. Equal weighted service does not guarantee equal waiting time for an individual request.

## What to improve

Hold token counts fixed but vary history lengths. Compare VTC's service gap with measured GPU time per client as attention becomes more expensive.

## Connections

[Orca](../orca/index.md) selects by arrival time at iteration boundaries. VTC uses those boundaries to account for tokens already generated before admitting more work.
