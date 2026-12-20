# Add a paper

You can make a contribution from GitHub without installing anything. For a typical paper, edit one Markdown file and append a relation to one YAML file. Use a single branch and pull request for both.

## Check the scope

Include systems research that changes how a service runs LLM inference or evaluates serving decisions. Identify the workload, system mechanism and measurable consequence. A training optimization or a model accuracy improvement alone does not qualify.

1. Search the [directory](../README.md#papers) for the paper title, system name and PDF. Update an existing preprint when it appears in a venue.
2. Read the full paper. Verify author order and affiliations on the title page, including footnotes. Locate the method, the relevant baseline and an experiment that tests the claim.
3. If the full paper or a meaningful connection is missing, open a proposal instead of submitting a placeholder.

## Write one note

Copy [the template](../content/papers/_template/index.md) to `content/papers/<id>/index.md`. [Orca](../content/papers/orca/index.md) is a complete example.

| Field | How to fill it |
| :--- | :--- |
| `id` | Match the folder. Use a short lowercase slug such as `sarathi-serve`. Omit the date. |
| `short_title` | Use the authors’ name for their system or a short descriptive phrase. Do not invent an acronym. |
| `title`, `authors` | Retain the official title and author order. Quote names and titles that contain YAML punctuation. |
| `year`, `date`, `venue` | Prefer a documented acceptance month. Otherwise use the publication month, or the first arXiv submission for a preprint. Store `YYYY-MM-01`. Only the month is displayed. |
| `paper_url`, `code_url` | Link to the full PDF. Add `code_url` only for a verified implementation or artifact. Identify a simulator or an upstream integration in the note. |
| `institutions` | Reuse IDs from [institutions.yml](../data/institutions.yml) in affiliation order. Check existing aliases before requesting a new entry. |
| `primary_dimension`, `dimensions` | Pick one main topic and include it in the list of relevant topics. |
| `problems`, `summary` | Name concrete bottlenecks. Describe one serving decision and its consequence in your own words. |
| `featured` | Leave false unless a maintainer selects the paper for a dense year. |

Keep the six section headings. Follow one request through the core method. Where possible point to a figure, equation, or algorithm. For a numerical result include the workload, model, hardware, metric and comparator needed to interpret it. Distinguish your suggested experiment from what the paper actually reports.

Use `[Orca](../orca/index.md)` for a related note. For an optional figure you have permission to use, save `images/batch.png` in the paper folder, add `![Two requests joining one batch](./images/batch.png)` and credit the source.

## Choose a topic

| ID | Main question |
| :--- | :--- |
| `scheduling` | Which requests or tokens advance together? |
| `memory` | How is the KV cache allocated, reused, compressed or moved? |
| `disaggregation` | Which workers execute each inference phase? |
| `scaling` | How many workers and which accelerators should the service use? |
| `decoding` | How are candidate tokens proposed or verified? |
| `routing` | Which replica receives a request? |
| `evaluation` | Which workloads, baselines and service objectives support a comparison? |

## Connect papers

Append an entry under `relations:` in [relations.yml](../data/relations.yml). For an existing pair, improve its description rather than adding a second edge. This example already exists.

```yaml
  - from: orca
    to: sarathi-serve
    type: extends
    dimension: scheduling
    description: >-
      Orca lets new prompts join active decodes at an iteration boundary.
      Sarathi-Serve keeps that boundary and splits a long prompt across
      iterations to limit delays for streaming requests.
```

| Type | Evidence to look for |
| :--- | :--- |
| `extends` | The later work preserves a mechanism and adds a capability. |
| `generalizes` | A method now works across a wider system boundary or workload. |
| `adapts` | A specific technique is reused for a different serving task. |
| `contrasts` | Two concrete designs trade different resources to solve the same bottleneck. |
| `concurrent-work` | Independent work from the same period, with evidence of parallel development. |
| `contextualizes` | A later survey or benchmark analyzes the earlier system in detail. |

List the earlier paper first for directed relations. For concurrent work, order does not imply priority. Choose the topic of the connection itself. A shared keyword, a citation or a baseline alone does not justify a link.

Every paper must connect to the existing graph. There is no maximum degree. If the evidence is too weak, keep the proposal open. For a missing category, discuss a change to the [controlled vocabulary](../data/taxonomy.yml) first.

## Submit

In the pull request, link the evidence for the date, affiliations and relations. Check the validation results. To add a relation alone, edit only the relation file. Do not edit generated README rows or `src/generated/content.json` by hand.
