# ProvingGround

**Outcome-based public procurement for government startup pilots.**

A platform connecting Indian government departments with startups for pilot-stage innovation projects. Originally built as **ProcureNext (SIH26136)** for Smart India Hackathon 2025 by a 6-person team.

`Next.js` · `TypeScript` · `Tailwind CSS` · `FastAPI` · `PostgreSQL` · `SQLAlchemy` · `ChromaDB`

## The problem

Government procurement is built for buying known commodities from established vendors, not for piloting unproven solutions from startups. Startups face heavy paperwork and rigid eligibility rules, and departments have no structured way to de-risk a startup engagement.

## The solution

ProvingGround frames procurement around **outcomes**, not specifications, and around **staged pilots**, not one-shot contracts.

1. An officer posts a problem statement with a baseline, target and measurement method.
2. Startups discover it, including through semantic matching, and submit a two-envelope (technical + commercial) proposal.
3. Every application goes through a fixed pipeline: eligibility screening, a dynamic document checklist, conflict-of-interest-gated technical scoring, QCBS-style ranking, six-axis risk profiling and a containment plan.
4. A hard Decision Readiness gate must pass before selection. There is no override.
5. Selected startups complete a bounded sandbox trial, then a tracked pilot ending in an explicit scale / iterate / stop decision.
6. Immutable compliance snapshots support audit.

## Key features

- Outcome-first problem statements with a publishing quality gate
- Advisory AI drafting (Groq-hosted LLM) that never writes to the record
- Semantic capability matching (sentence-transformers + ChromaDB)
- Sealed two-envelope bids
- Rule-driven document checklists
- Five-check eligibility screening
- Conflict-of-interest-gated evaluator scoring
- QCBS ranking (70/30 technical/commercial) computed at query time
- Six-axis automated risk profiling
- Fixed five-stage pilot execution with milestones and KPI verdicts
- Append-only audit logging and on-demand compliance snapshots

## Tech stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, Uvicorn, SQLAlchemy, Alembic |
| Database | PostgreSQL |
| Auth | JWT, bcrypt |
| Matching | ChromaDB, sentence-transformers (BAAI/bge-small-en-v1.5) |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS v4 |
| UI libraries | Framer Motion, lucide-react |

## Project structure

```
backend/    FastAPI service (auth, routers, schemas, services, alembic, scripts)
frontend/   Next.js app (admin, officer, startup, evaluator, independent-evaluator)
```

## Setup

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
python -m scripts.seed_rubric_criteria
uvicorn app.main:app --reload
```

Fill in `DATABASE_URL`, `JWT_SECRET` and `GROQ_API_KEY` in `.env`.

### Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

The frontend proxies all `/api/*` calls to the FastAPI backend through `next.config.ts`.

## Team

- **Darshan**: backend layers 1-4, audit log, bulk endpoints
- **Nikhil**: backend layer 5 (sandbox, contracts, milestones, KPIs, compliance records)
- **Arjun**: frontend (Next.js app, design system, role-specific UI)
- Semantic matching and external API integration were built by the team together.

## Future enhancements

- Audit log read endpoint
- Background job for stalled commercial unlock
- Configurable QCBS weights and risk thresholds
- Configurable contract clause templates
- Per-role field masking on startup profile views
- Wiring the independent evaluator caseload page to its backend endpoint

## Limitations

CORS is open (`allow_origins=["*"]`) for development. Tighten it before any production deployment.
