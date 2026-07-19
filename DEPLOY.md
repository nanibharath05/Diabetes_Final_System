# Free Deployment Guide

Fully free stack for this project:

| Piece | Provider | Why |
|---|---|---|
| Postgres | [Neon](https://neon.tech) free tier | No 90-day expiry (unlike Render's free Postgres) |
| `ml_service`, `core_service`, `chatbot_service` | [Render](https://render.com) free web services | 512MB RAM is enough now that RAG embeddings are hosted by Pinecone instead of a local `torch` model |
| Frontend (Angular) | [Vercel](https://vercel.com) free | Static hosting, trivial Angular support |

None of `gh`/`render`/`vercel` CLIs are assumed installed — everything below uses each provider's web dashboard.

**Free-tier caveat**: Render free services sleep after 15 minutes idle. The first request after a while wakes them up (~30-60s). `core_service` calling a cold `ml_service` is handled — see `ML_SERVICE_TIMEOUT` in `core_service.py` (defaults to 60s).

---

## 1. Push this repo to GitHub

Render and Vercel both deploy from a connected GitHub repo, so commit and push first (see the project's normal git workflow).

## 2. Create the Postgres database (Neon)

1. Sign up at neon.tech, create a project (any region).
2. Create a database (or use the default one).
3. Copy the connection string it gives you — it looks like:
   `postgresql://user:password@ep-xxxx.region.aws.neon.tech/dbname?sslmode=require`
4. Keep this — you'll paste it as `DATABASE_URL` in Render (step 3). `shared_db.py` uses `DATABASE_URL` directly if set, so no other DB env vars are needed.

## 3. Deploy the 3 backend services (Render Blueprint)

1. In the Render dashboard: **New > Blueprint**, select this repo. Render reads `render.yaml` at the repo root and proposes 3 services: `diabetes-ml-service`, `diabetes-core-service`, `diabetes-chatbot-service`.
2. Before applying, fill in the env vars marked `sync: false` in `render.yaml` for each service:
   - **diabetes-core-service**: `DATABASE_URL` (from step 2), `GROQ_API_KEY`, `PINECONE_API_KEY`, `CORS_ORIGINS` (leave blank for now — comes back in step 5), `ML_SERVICE_URL` (leave blank for now — comes back below)
   - **diabetes-chatbot-service**: `DATABASE_URL`, `GROQ_CHATBOT_API_KEY`, `PINECONE_API_KEY`, `CORS_ORIGINS` (leave blank for now)
   - **diabetes-ml-service**: no secrets needed
3. Deploy. Once all 3 are live, note each service's `https://<name>.onrender.com` URL from the dashboard.
4. Go to **diabetes-core-service > Environment**, set `ML_SERVICE_URL` to the ml-service's URL (e.g. `https://diabetes-ml-service.onrender.com`), and trigger a manual deploy/restart.

## 4. Re-populate Pinecone (only if you have existing report data)

If this Postgres already has reports from a previous deployment, run the backfill script once so the chatbot's retrieval works for them (a fresh/empty DB doesn't need this — new reports are indexed automatically as they're created):

```bash
DATABASE_URL="<your neon connection string>" PINECONE_API_KEY="..." PINECONE_INDEX_NAME="diabetes-reports" python backfill.py
```

## 5. Deploy the frontend (Vercel)

1. In Vercel: **Add New > Project**, import this repo.
2. Set **Root Directory** to `frontend`.
3. Vercel auto-detects `frontend/vercel.json` (build command `npm run vercel-build`, output `dist/diabetes-portal`).
4. Add project environment variables:
   - `CORE_API_URL` = the `diabetes-core-service` Render URL (step 3)
   - `CHATBOT_API_URL` = the `diabetes-chatbot-service` Render URL (step 3)
5. Deploy. Note the resulting `https://<your-project>.vercel.app` URL.

## 6. Lock down CORS

Go back to Render, and on **both** `diabetes-core-service` and `diabetes-chatbot-service`, set `CORS_ORIGINS` to your Vercel URL (e.g. `https://your-project.vercel.app`), then trigger a manual deploy/restart on each.

## 7. Verify

- `https://<ml-service>.onrender.com/health`
- `https://<core-service>.onrender.com/health`
- `https://<chatbot-service>.onrender.com/health`
- Open the Vercel URL, register a user, submit a report, and try the chatbot.

Expect the very first request to a service to be slow (cold start) — that's normal on the free tier.
