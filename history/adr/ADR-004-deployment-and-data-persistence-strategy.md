# ADR-004: Deployment and Data Persistence Strategy

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2026-12-19
- **Feature:** 002-advanced-admin-panel
- **Context:** The user asks to plan for eventual GitHub and Vercel deployment and environment-based configuration with no committed secrets. Today the project uses a local SQLite database via Prisma and local `.env`/`.env.example` files. Changing database engines inside this feature would break the existing local workflow and exceed the smallest viable change.

## Decision

Keep local development stable while making deployment requirements explicit:

- **Local database**: Continue using SQLite via Prisma for development and the existing `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed` workflow.
- **Deployment configuration**: Use environment variables (`DATABASE_URL`, `SESSION_SECRET`, seed variables) for all deployment-specific settings; never commit secrets.
- **Hosted persistence**: Document that a deployed instance requires a persistent hosted database; do not rely on a serverless instance's local SQLite file.
- **Provider change deferred**: Keep the Prisma provider switch (for example, to PostgreSQL) as a separate deployment follow-up, not part of this feature's code changes.
- **Data access**: Keep Prisma as the single data-access layer; do not add a repository abstraction over it for engine portability.
- **Parity checks**: Run the same verification gates locally and document a deployment checklist in `quickstart.md`.

## Consequences

### Positive

- Existing developers keep their current setup and seed workflow.
- No new dependencies or engine migration are introduced in this feature.
- Secrets are isolated from source control and deployment uses standard environment configuration.
- The team has an explicit, reviewable path to hosted deployment.
- Prisma remains the source of truth for schema and migrations.

### Negative

- A serverless deployment with the current SQLite provider is not durable; the deployment checklist must be followed.
- A later provider switch will require a separate migration plan and validation.
- Local and hosted data behavior may diverge if the provider switch is delayed too long.
- No abstraction layer means engine-specific Prisma details remain visible in queries and migrations.

## Alternatives Considered

- **Switch to PostgreSQL in this feature**: More deployment-native, but breaks the local workflow, adds migration risk, and violates smallest-change constraints. Rejected.
- **Use SQLite on Vercel**: No code change, but the filesystem is ephemeral/non-persistent. Rejected as unsafe for production data.
- **Add a database abstraction layer**: Could ease future provider swaps, but adds complexity without current need. Rejected under YAGNI.
- **External database-as-a-service with direct SDK**: Avoids Prisma provider concerns, but replaces the established data layer and increases rework. Rejected.

## References

- Feature Spec: [spec.md](../../specs/002-advanced-admin-panel/spec.md) (FR-030, DC-008)
- Implementation Plan: [plan.md](../../specs/002-advanced-admin-panel/plan.md) (Technical Context — Storage/Constraints, Phase 10)
- Research: [research.md](../../specs/002-advanced-admin-panel/research.md) (section 4)
- Quickstart: [quickstart.md](../../specs/002-advanced-admin-panel/quickstart.md) (sections 2 and 7)
- Related ADRs: ADR-001 (single deployable unit), ADR-003 (persisted audit records)
- Evaluator Evidence: [009-advanced-admin-panel-plan.plan.prompt.md](../prompts/002-advanced-admin-panel/009-advanced-admin-panel-plan.plan.prompt.md)
- Alignment Review: [012-adr-planning-alignment-review.misc.prompt.md](../prompts/002-advanced-admin-panel/012-adr-planning-alignment-review.misc.prompt.md)
