import os

from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk


UPLOAD_DIR = "uploads"


def save_document(
    db: Session,
    user_id: int,
    filename: str,
    file_path: str
):
    document = Document(
        user_id=user_id,
        filename=filename,
        file_path=file_path
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return document


def delete_document(db: Session, document: Document):
    db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document.id
    ).delete()

    if os.path.exists(document.file_path):
        os.remove(document.file_path)

    db.delete(document)
    db.commit()