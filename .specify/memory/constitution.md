<!--
Sync Impact Report
- Version change: (template) -> 1.0.0
- Modified principles:
  - Template placeholder 1 -> I. Spec-Driven Delivery (NON-NEGOTIABLE)
  - Template placeholder 2 -> II. Smallest Viable Change
  - Template placeholder 3 -> III. Verifiable Acceptance
  - Template placeholder 4 -> IV. Source of Truth & No Invention
  - Template placeholder 5 -> V. Traceability & Decision Records
  - Template placeholder 6 -> VI. Clarity & Simplicity
- Added sections:
  - Quality & Security Constraints
  - Development Workflow
  - Governance (filled from template)
- Removed sections:
  - None (template placeholders replaced)
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check is generic; no change required)
  - ✅ .specify/templates/spec-template.md (aligned; no change required)
  - ✅ .specify/templates/tasks-template.md (aligned; no change required)
  - ⚠ .specify/templates/commands/ (directory not present; no command templates to verify)
- Follow-up TODOs:
  - TODO(RATIFICATION_DATE): Confirm original adoption date; set to 2026-12-18 as initial
    ratification for this version.
  - TODO(PROJECT_SCOPE): Confirm product scope/details for "OpenCode Website" as the
    project evolves (e.g., audience, deployment target, tech stack).
-->
# OpenCode Website Constitution

## Core Principles

### I. Spec-Driven Delivery (NON-NEGOTIABLE)
All non-trivial work MUST follow the Spec-Driven Development flow: specification (`spec.md`) ->
plan (`plan.md`) -> tasks (`tasks.md`) -> implementation. No implementation work begins without
the governing spec/plan artifacts for the feature. Each artifact MUST define clear scope, inputs,
and acceptance criteria before the next stage proceeds.
Rationale: Prevents ambiguity, rework, and untraceable changes by making intent explicit first.

### II. Smallest Viable Change
Changes MUST be the smallest diff that satisfies the stated requirement. Unrelated refactors,
drive-by renames, and speculative abstractions MUST NOT be included. Existing code style,
structure, and naming conventions MUST be preserved unless the change explicitly requires otherwise.
Rationale: Small, focused changes reduce risk, ease review, and keep history auditable.

### III. Verifiable Acceptance
Every change MUST include testable acceptance criteria. When the project has an automated test or
build/lint/type-check workflow, affected work MUST pass the relevant checks before completion.
Error paths, edge cases, and constraints MUST be stated explicitly in specs and plans; silent
failure is not acceptable.
Rationale: Correctness is demonstrated by evidence, not assumption.

### IV. Source of Truth & No Invention
Agents and contributors MUST NOT invent APIs, data shapes, contracts, or requirements. Unknowns
MUST be surfaced as targeted clarifications. Code and configuration references MUST point to real
files/lines when discussed. Secrets, tokens, and credentials MUST never be hardcoded; use
environment configuration and documented setup.
Rationale: Grounded work prevents integration breakage and security leaks.

### V. Traceability & Decision Records
Every user request MUST produce a Prompt History Record (PHR) routed under `history/prompts/`
per the project rules. Architecturally significant decisions (long-term impact, real alternatives,
cross-cutting scope) MUST be flagged for an ADR using `/sp.adr <title>` and MUST NOT be
auto-created without user consent.
Rationale: Durable traceability preserves context, rationale, and accountability.

### VI. Clarity & Simplicity
Designs and implementations MUST favor the simplest solution that meets requirements (YAGNI).
Interfaces, content, and code MUST be readable and consistent with surrounding patterns.
Complexity MUST be justified in the plan's Complexity Tracking section when a constitution
constraint is intentionally violated.
Rationale: Simple systems are easier to verify, maintain, and extend.

## Quality & Security Constraints

- **Technology discipline**: Use the project's established stack and conventions; document any new
  dependency with rationale in the feature plan before adoption.
- **Security**: No secrets in source control. Validate and sanitize external input at boundaries.
  Apply least-privilege access for any credentials or integrations.
- **Performance & accessibility**: User-facing pages MUST remain responsive and accessible; define
  measurable budgets (e.g., load time, Core Web Vitals, accessibility checks) in feature specs when
  applicable.
- **Documentation**: User-visible behavior changes MUST be reflected in relevant docs/specs.
- **Observability where applicable**: Errors and critical operations MUST be diagnosable through
  clear messages and/or logs appropriate to the platform.

## Development Workflow

- **Flow**: Clarify -> specify -> plan -> tasks -> implement -> validate -> record PHR.
- **Review gate**: Changes MUST be reviewed against this constitution and the feature's acceptance
  criteria before being considered complete.
- **Testing gate**: Run the smallest relevant set of checks/tests for the touched area; record
  results. Do not claim checks passed unless they were executed.
- **ADR gate**: When a decision meets the significance test (impact + alternatives + scope), suggest
  an ADR and wait for user consent.
- **Commit discipline**: Prefer small, coherent commits with messages that describe the why.

## Governance

This constitution supersedes conflicting local practices for this repository. All specs, plans,
tasks, and reviews MUST verify compliance with these principles.

**Amendments**: Proposed changes MUST be documented in a PR/change description stating the reason,
the version bump, and any migration or follow-up work. Amendments take effect when merged into the
default branch.

**Versioning policy** (semantic):
- MAJOR: Backward-incompatible governance change or principle removal/redefinition.
- MINOR: New principle/section added or materially expanded guidance.
- PATCH: Clarifications, wording, typo fixes, non-semantic refinements.

**Compliance review**: Every plan MUST include a Constitution Check gate. Reviewers MUST flag
violations; approved violations MUST be recorded in the plan's Complexity Tracking table with
justification.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
