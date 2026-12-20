---
id: "agent-validation"
short_title: "Agent Validation"
title: "Validation-driven Deployment of LLM Inference Platforms for Agentic Workloads"
authors: ["Shai Gretz","Alon Halfon","Yoav Katz","Lena Dankin","Michal Jacovi","Rachel Tzoref-Brill","Kfir Toledo","Elron Bandel","Natan Ergas","Michal Malka","Pravein Govindan Kannan","Maroon Ayoub","Michal Shmueli-Scheuer"]
year: 2026
date: "2026-11-01"
venue: "arXiv"
paper_url: "https://arxiv.org/pdf/2611.25905"
institutions: ["ibm-research","red-hat-ai"]
primary_dimension: "evaluation"
dimensions: ["evaluation","scaling"]
problems: ["Deployment validation","Capacity planning"]
featured: false
summary: "The study pairs recorded agent sessions with targeted synthetic tests to check which serving behaviors a deployment exercise actually reaches."
---

## Why it matters

A successful load test can leave an important cache transition completely untested. Increasing the number of sessions will not necessarily make that transition happen.

## Core method

[The replay pipeline](https://arxiv.org/pdf/2611.25905#page=5) captures messages, tool calls, sampling settings and timestamps. It infers dependencies from content and timing to reconstruct sessions against another deployment. [Unlike token forcing inside an engine](https://arxiv.org/pdf/2611.25905#page=10), replay here passes actual outputs to dependent requests and uses the serving API to constrain tool selection. Keeping request contents lets the engine see shared prefixes without assuming that any particular prefix will hit.

The authors compare the Python statements reached by live agents, replayed sessions and generated traffic. When none exercises a target path, they build a synthetic workload around its prerequisites. Restoring a prefix from host memory requires both enough pressure to evict it and a later request that needs it.

## Contributions

The procedure gives a concrete reason to add a synthetic test even when realistic traffic is available. The authors also check how well the captured sessions predict deployment capacity.

## Strengths and limitations

In the [cache restoration study](https://arxiv.org/pdf/2611.25905#page=8), none of 24 runs reached the host to GPU restore path. A targeted workload added coverage of 124 statements in offloading and tiering. Executing those statements does not prove that restored tokens are correct or that GPU kernels are covered.

## What to improve

After each forced restore, compare the next token distribution against recomputing the same prefix. Report correctness and extra latency alongside path coverage.

## Connections

[XPerf](../xperf/index.md) replays dependencies to keep benchmark traffic repeatable. This study uses replay alongside live and synthetic runs to determine which cache transitions the benchmark misses.
