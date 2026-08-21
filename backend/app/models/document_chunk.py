from sqlalchemy import Column, Integer, Text, ForeignKey

from app.database.database import Base


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    document_id = Column(
        Integer,
        ForeignKey("documents.id"),
        nullable=False
    )

    content = Column(
        Text,
        nullable=False
    )

    chunk_index = Column(
    Integer,
    nullable=False
    )
    embedding = Column(
        Text,
        nullable=True
    )