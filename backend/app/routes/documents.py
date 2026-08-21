import os
import shutil

from fastapi import (
    APIRouter,
    Depends,
    File,
    UploadFile,
    HTTPException
)

from sqlalchemy.orm import Session

from app.database.database import get_db

from app.models.user import User
from app.models.document import Document
from app.models.document_chunk import DocumentChunk

from app.services.auth_dependency import get_current_user
from app.services.document_service import save_document, delete_document
from app.services.pdf_service import extract_text_from_pdf
from app.services.chunk_service import (
    split_text,
    save_chunks
)
from app.schemas.document import QuestionRequest

from app.services.search_service import find_relevant_chunks

from app.services.ai_service import ask_ai

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


UPLOAD_DIR = "uploads"


# --------------------------------------------------
# PDF UPLOAD
# --------------------------------------------------

@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Sadece PDF kabul et
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Sadece PDF dosyaları yüklenebilir."
        )

    # uploads klasörünü oluştur
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # Dosyanın kaydedileceği yol
    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    # PDF'yi kaydet
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    # Document kaydı oluştur
    document = save_document(
        db=db,
        user_id=current_user.id,
        filename=file.filename,
        file_path=file_path
    )

    # PDF'den text çıkar
    text = extract_text_from_pdf(file_path)

    # Text'i chunk'lara böl
    chunks = split_text(text)

    # Chunk'ları database'e kaydet
    save_chunks(
        db=db,
        document_id=document.id,
        chunks=chunks
    )

    return {
        "message": "PDF başarıyla yüklendi.",
        "document_id": document.id,
        "filename": document.filename,
        "chunk_count": len(chunks)
    }


# --------------------------------------------------
# LIST DOCUMENTS
# --------------------------------------------------

@router.get("")
def list_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).all()

    return [
        {
            "id": document.id,
            "filename": document.filename,
            "created_at": document.created_at,
            "chunk_count": db.query(DocumentChunk).filter(
                DocumentChunk.document_id == document.id
            ).count()
        }
        for document in documents
    ]


# --------------------------------------------------
# DELETE DOCUMENT
# --------------------------------------------------

@router.delete("/{document_id}")
def remove_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Belge bulunamadı."
        )

    delete_document(db, document)

    return {"message": "Belge silindi."}


# --------------------------------------------------
# DOCUMENT CHUNKS
# --------------------------------------------------

@router.get("/{document_id}/chunks")
def get_document_chunks(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Belge gerçekten bu kullanıcıya mı ait?
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Belge bulunamadı."
        )

    # Belgenin chunk'larını getir
    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document_id
    ).all()

    return [
        {
            "id": chunk.id,
            "content": chunk.content
        }
        for chunk in chunks
    ]
@router.post("/{document_id}/ask")
def ask_document(
    document_id: int,
    request: QuestionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Belge bulunamadı."
        )

    results = find_relevant_chunks(
        db=db,
        document_id=document_id,
        question=request.question,
        top_k=5
    )

    if not results:
        raise HTTPException(
            status_code=404,
            detail="Belge içerisinde uygun içerik bulunamadı."
        )

    context = "\n\n".join(
        result["chunk"].content
        for result in results
    )

    try:
        answer = ask_ai(
            question=request.question,
            context=context
        )
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="AI servisine şu anda ulaşılamıyor, lütfen tekrar deneyin."
        )

    return {
        "question": request.question,
        "answer": answer,
        "sources": [
            {
                "chunk_id": result["chunk"].id,
                "chunk_index": result["chunk"].chunk_index,
                "content": result["chunk"].content,
                "score": result["score"]
            }
            for result in results
        ]
    }