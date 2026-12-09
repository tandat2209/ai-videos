---
name: science-topic-discovery
description: Discover curiosity-led Vietnamese science questions for the channel; use before creating a new episode.
---

# Purpose

Discover curiosity-led Vietnamese science questions for the channel; use before creating a new episode.

## Inputs

Channel audience, knowledge/catalog.json, production constraints.

## Outputs

A ranked shortlist with one central question, domain, curriculum status, source leads and feasible visual demonstration.

## Workflow

1. Run npm run topic:discover for seed ideas, then read the source leads before claiming feasibility.
2. Rank everyday mystery, explanatory payoff, age fit, evidence availability and animation cost.
3. Choose one question and run episode:create with a fresh ID; keep unverified curriculum tags explicit.

## Quality criteria

A concrete visual explanation is possible without paid generation APIs.

## Common failure modes

Choosing a broad lecture topic; treating the seed catalog as researched scientific evidence.

## Example

For the Moon pilot, choose why it does not hit Earth; omit a complete lecture on celestial mechanics.
