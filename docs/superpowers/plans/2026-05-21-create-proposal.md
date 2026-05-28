# Create Proposal Module — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the Create Proposal sub-module under Action Plan with Listing, Create (6-step wizard), and Detail/Scrutiny pages supporting Works, Goods, and Services proposal categories.

**Architecture:** Orchestrator pattern (ProposalPage → List/Create/Detail pages). Step wizard with 6 step components under `steps/`. Follows FundRelease/BudgetPlanning pattern exactly.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest, @testing-library/react

---

### Files

| File | Action |
|------|--------|
| `src/modules/action-plan/types.ts` | Create |
| `src/modules/action-plan/mockData.ts` | Create |
| `src/modules/action-plan/ProposalListPage.tsx` | Create |
| `src/modules/action-plan/ProposalListPage.test.tsx` | Create |
| `src/modules/action-plan/steps/StepBasicDetails.tsx` | Create |
| `src/modules/action-plan/steps/StepLocation.tsx` | Create |
| `src/modules/action-plan/steps/StepAgency.tsx` | Create |
| `src/modules/action-plan/steps/StepTypeSpecific.tsx` | Create |
| `src/modules/action-plan/steps/StepCompositeWorks.tsx` | Create |
| `src/modules/action-plan/steps/StepDocuments.tsx` | Create |
| `src/modules/action-plan/ProposalCreatePage.tsx` | Create |
| `src/modules/action-plan/ProposalCreatePage.test.tsx` | Create |
| `src/modules/action-plan/ProposalDetailPage.tsx` | Create |
| `src/modules/action-plan/ProposalDetailPage.test.tsx` | Create |
| `src/modules/action-plan/ProposalPage.tsx` | Create |
| `src/modules/action-plan/ProposalPage.test.tsx` | Create |
| `src/components/ContentArea.tsx` | Modify |

See design spec: `docs/superpowers/specs/2026-05-21-create-proposal-design.md`
