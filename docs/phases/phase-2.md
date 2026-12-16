# Phase 2 — Deterministic analytical engine

Status: pass (2026-12-16).

## What was formalized

`analyzeDraft` remains the only scorer. The model is S ≤ C ≤ H, K a positive integer, publication time only. Explanation metadata comes from that pass. The UI reads it.

Adversarial cases cover cutoff equality, the next millisecond, offset timestamps, ineligible classes, unknown traders, conflicting ids, ties, sub-minute keep-count, empty complete reviews, and empty partial reviews. Twenty-four seeded invariant checks passed.

Partial coverage can show a lower bound and must withhold a definitive earliest time and a conclusive negative.

## Live regression

This phase was conditional until an authenticated snapshot was scored after the engine change. Phase 3 did that. The engine was not given hardcoded live counts. The observations are in [../STATE.md](../STATE.md).

## Preserved

The canonical fixture result did not change.
