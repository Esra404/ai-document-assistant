import json
import numpy as np

from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import create_embedding


def cosine_similarity(vector_a, vector_b):

    a = np.array(vector_a)
    b = np.array(vector_b)

    denominator = (
        np.linalg.norm(a) * np.linalg.norm(b)
    )

    if denominator == 0:
        return 0.0

    return float(
        np.dot(a, b) / denominator
    )


def find_relevant_chunks(
    db: Session,
    document_id: int,
    question: str,
    top_k: int = 3
):

    # Kullanıcının sorusunu embedding'e çevir
    question_embedding = create_embedding(question)

    # Sadece bu belgeye ait chunk'ları getir
    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document_id
    ).all()

    results = []

    for chunk in chunks:

        # Embedding yoksa geç
        if not chunk.embedding:
            continue

        try:

            chunk_embedding = json.loads(
                chunk.embedding
            )

            score = cosine_similarity(
                question_embedding,
                chunk_embedding
            )

            results.append(
                {
                    "chunk": chunk,
                    "score": score
                }
            )

        except Exception as e:

            print(
                f"Embedding okunamadı. "
                f"Chunk ID: {chunk.id} "
                f"Hata: {e}"
            )

    # En yüksek similarity önce
    results.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    # DEBUG
    print("\n===== SEARCH RESULTS =====")

    for result in results:

        print(
            f"Chunk ID: {result['chunk'].id} "
            f"Score: {result['score']:.4f}"
        )

    print("==========================\n")

    return results[:top_k]