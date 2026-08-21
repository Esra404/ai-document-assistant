import json

from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk
from app.services.embedding import create_embedding


def cosine_similarity(vec1, vec2):
    dot_product = sum(a * b for a, b in zip(vec1, vec2))

    norm1 = sum(a * a for a in vec1) ** 0.5
    norm2 = sum(b * b for b in vec2) ** 0.5

    if norm1 == 0 or norm2 == 0:
        return 0

    return dot_product / (norm1 * norm2)


def find_relevant_chunks(
    db: Session,
    document_id: int,
    question: str,
    top_k: int = 3
):
    question_embedding = create_embedding(question)

    chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .all()
    )

    results = []

    for chunk in chunks:

        if not chunk.embedding:
            continue

        try:
            chunk_embedding = json.loads(chunk.embedding)

            similarity = cosine_similarity(
                question_embedding,
                chunk_embedding
            )

            results.append(
                {
                    "chunk": chunk,
                    "similarity": similarity
                }
            )

        except Exception:
            continue

    results.sort(
        key=lambda x: x["similarity"],
        reverse=True
    )

    return results[:top_k]