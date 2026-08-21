from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.services.question_service import find_relevant_chunks


router = APIRouter(
    prefix="/api/questions",
    tags=["questions"]
)


@router.post("/ask")
def ask_question(
    question: str,
    document_id: int,
    db: Session = Depends(get_db)
):

    results = find_relevant_chunks(
        db=db,
        document_id=document_id,
        question=question
    )

    if not results:
        return {
            "answer": "İlgili bilgi bulunamadı.",
            "sources": "0 ilgili bölüm bulundu"
        }

    return {
        "answer": results[0]["chunk"].content,
        "sources": f"{len(results)} ilgili bölüm bulundu"
    }