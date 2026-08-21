# import json

# from sqlalchemy.orm import Session

# from app.models.document_chunk import DocumentChunk
# from app.services.embedding_service import create_embedding

# from app.services.embedding import create_embedding
# def split_text(
#     text: str,
#     chunk_size: int = 1000,
#     overlap: int = 200
# ):
#     chunks = []

#     start = 0

#     while start < len(text):

#         end = start + chunk_size

#         chunk = text[start:end]

#         if chunk.strip():
#             chunks.append(chunk.strip())

#         start += chunk_size - overlap

#     return chunks


# def save_chunks(
#     db: Session,
#     document_id: int,
#     chunks: list[str]
# ):

#     for index, chunk in enumerate(chunks):

#         embedding = create_embedding(chunk)

#         document_chunk = DocumentChunk(
#             document_id=document_id,
#             content=chunk,
#             chunk_index=index,
#             embedding=json.dumps(embedding)
#         )

#         db.add(document_chunk)

#     db.commit()
from sqlalchemy.orm import Session
import json

from app.models.document_chunk import DocumentChunk
from app.services.embedding import create_embedding


def split_text(
    text: str,
    chunk_size: int = 500,
    overlap: int = 150
):
    chunks = []

    start = 0

    while start < len(text):
        end = start + chunk_size

        chunk = text[start:end]

        if chunk.strip():
            chunks.append(chunk.strip())

        start += chunk_size - overlap

    return chunks


def save_chunks(
    db: Session,
    document_id: int,
    chunks: list[str]
):
    for index, chunk in enumerate(chunks):

        embedding = create_embedding(chunk)

        document_chunk = DocumentChunk(
            document_id=document_id,
            content=chunk,
            chunk_index=index,
            embedding=json.dumps(embedding)
        )

        db.add(document_chunk)

    db.commit()