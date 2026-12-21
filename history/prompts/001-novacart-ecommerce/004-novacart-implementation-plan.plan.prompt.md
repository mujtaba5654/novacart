---
id: 004
title: NovaCart implementation plan
stage: plan
date: 2026-12-18
surface: agent
model: opencode/big-pickle
feature: 001-novacart-ecommerce
branch: 001-novacart-ecommerce
user: Muhammad Mujtaba
command: /sp.plan
labels: ["plan", "novacart", "architecture", "research", "contracts"]
links:
  spec: specs/001-novacart-ecommerce/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-novacart-ecommerce/plan.md
  - specs/001-novacart-ecommerce/research.md
  - specs/001-novacart-ecommerce/data-model.md
  - specs/001-novacart-ecommerce/quickstart.md
  - specs/001-novacart-ecommerce/contracts/products.md
  - specs/001-novacart-ecommerce/contracts/auth.md
  - specs/001-novacart-ecommerce/contracts/checkout.md
  - specs/001-novacart-ecommerce/contracts/admin-products.md
  - AGENTS.md
  - history/prompts/001-novacart-ecommerce/004-novacart-implementation-plan.plan.prompt.md
tests:
  - none
---

## Prompt

## User Input

```text

```

You **MUST** consider the user input before proceeding (if not empty).

## Outline

1. **Setup**: Run `.specify/scripts/powershell/setup-plan.ps1 -Json` from repo root and parse JSON for FEATURE_SPEC, IMPL_PLAN, SPECS_DIR, BRANCH. For single quotes in args like "I'm Groot", use escape syntax: e.g 'I'\''m Groot' (or double-quote if possible: "I'm Groot").

2. **Load context**: Read FEATURE_SPEC and `.specify/memory/constitution.md`. Load IMPL_PLAN template (already copied).

3. **Execute plan workflow**: Follow the structure in IMPL_PLAN template to:
   - Fill Technical Context (mark unknowns as "NEEDS CLARIFICATION")
   - Fill Constitution Check section from constitution
   - Evaluate gates (ERROR if violations unjustified)
   - Phase 0: Generate research.md (resolve all NEEDS CLARIFICATION)
   - Phase 1: Generate data-model.md, contracts/, quickstart.md
   - Phase 1: Update agent context by running the agent script
   - Re-evaluate Constitution Check post-design

4. **Stop and report**: Command ends after Phase 2 planning. Report branch, IMPL_PLAN path, and generated artifacts.

## Phases

### Phase 0: Outline & Research

1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:

   ```text
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

### Phase 1: Design & Contracts

**Prerequisites:** `research.md` complete

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Agent context update**:
   - Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType opencode`
   - These scripts detect which AI agent is in use
   - Update the appropriate agent-specific context file
   - Add only new technology from current plan
   - Preserve manual additions between markers

**Output**: data-model.md, /contracts/*, quickstart.md, agent-specific file

## Key rules

- Use absolute paths
- ERROR on gate failures or unresolved clarifications

---

As the main request completes, you MUST create and complete a PHR (Prompt History Record) using agent‑native tools when possible.

1) Determine Stage
   - Stage: constitution | spec | plan | tasks | red | green | refactor | explainer | misc | general

2) Generate Title and Determine Routing:
   - Generate Title: 3–7 words (slug for filename)
   - Route is automatically determined by stage:
     - `constitution` → `history/prompts/constitution/`
     - Feature stages → `history/prompts/<feature-name>/` (spec, plan, tasks, red, green, refactor, explainer, misc)
     - `general` → `history/prompts/general/`

3) Create and Fill PHR (Shell first; fallback agent‑native)
   - Run: `.specify/scripts/bash/create-phr.sh --title "<title>" --stage <stage> [--feature <name>] --json`
   - Open the file and fill remaining placeholders (YAML + body), embedding full PROMPT_TEXT (verbatim) and concise RESPONSE_TEXT.
   - If the script fails:
     - Read `.specify/templates/phr-template.prompt.md` (or `templates/…`)
     - Allocate an ID; compute the output path based on stage from step 2; write the file
     - Fill placeholders and embed full PROMPT_TEXT and concise RESPONSE_TEXT

4) Validate + report
   - No unresolved placeholders; path under `history/prompts/` and matches stage; stage/title/date coherent; print ID + path + stage + title.
   - On failure: warn, don't block. Skip only for `/sp.phr`.

## Response snapshot

- Ran `setup-plan.ps1 -Json`; parsed `FEATURE_SPEC`, `IMPL_PLAN`, `SPECS_DIR`, `BRANCH=001-novacart-ecommerce`.
- Loaded spec and constitution. Filled `plan.md` with resolved Technical Context (TypeScript/Node 20, Next.js App Router, React, Tailwind, Prisma/SQLite, bcryptjs, Vitest/Playwright) and a PASS Constitution Check (pre- and post-design).
- Phase 0: created `research.md` with decisions, rationale, alternatives for architecture, styling, persistence, cart, auth, checkout, search/filter, testing, secrets; all NEEDS CLARIFICATION resolved.
- Phase 1: created `data-model.md` (User, Category, Product, Cart, CartItem, Order, OrderItem with rules/relationships/state transitions), four REST contract docs, and `quickstart.md`.
- Ran `update-agent-context.ps1 -AgentType opencode`; created `AGENTS.md`, then corrected its generated Project Structure block to match the planned single Next.js app layout.
- Validated no unresolved placeholders/gate violations remain. Command stopped after planning (no implementation).

## Outcome

- ✅ Impact: Implementation plan and design artifacts complete; ready for `/sp.tasks`.
- 🧪 Tests: none (planning artifacts; verification gates documented in quickstart).
- 📁 Files: plan.md, research.md, data-model.md, quickstart.md, contracts/*.md, AGENTS.md, this PHR.
- 🔁 Next prompts: `/sp.tasks` to generate the task list; ADR suggestion optional if architecture decisions need formal record.
- 🧠 Reflection: No user input required; chose a practical single-stack student-project design with explicit rationale.

## Evaluation notes (flywheel)

- Failure modes observed: Generated AGENTS.md initially showed a generic backend/frontend tree; manually corrected to single-app structure.
- Graders run and results (PASS/FAIL): Constitution Check PASS; placeholder scan PASS; agent-context update script PASS.
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): Adjust update-agent-context.ps1 to read the plan's Project Structure section rather than defaulting to backend/frontend.
