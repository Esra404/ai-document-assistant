from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine
from app.models import User, Document, DocumentChunk
from app.routes.auth import router as auth_router
from app.routes.documents import router as documents_router

Base.metadata.create_all(bind=engine)


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://localhost:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

app.include_router(documents_router)
@app.get("/")
def home():
    return {"message": "AI Document Assistant çalışıyor!"}