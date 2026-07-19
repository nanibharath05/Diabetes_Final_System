# ═══════════════════════════════════════════════════════════════════════════════
# One-off script: re-index all existing Postgres reports into Pinecone.
# Run this once after changing the embedding model/dimension in rag_engine.py
# (or on first deploy against a fresh Pinecone index) so existing users'
# reports remain searchable by the chatbot's RAG retrieval.
#
# Usage: python backfill.py
# ═══════════════════════════════════════════════════════════════════════════════

from shared_db import SessionLocal, Report
from rag_engine import get_rag_engine


def main():
    rag = get_rag_engine()
    db = SessionLocal()
    try:
        reports = db.query(Report).all()
        print(f"[Backfill] Found {len(reports)} report(s) to index.")
        for report in reports:
            rag.index_report(report)
        print(f"[Backfill] Done. Indexed {len(reports)} report(s).")
    finally:
        db.close()


if __name__ == "__main__":
    main()
