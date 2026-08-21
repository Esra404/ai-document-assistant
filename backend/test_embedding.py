from app.services.embedding_service import create_embedding


text = "Son başvuru tarihi 15 Eylül'dür."

embedding = create_embedding(text)

print("Embedding oluşturuldu!")
print("Boyut:", len(embedding))
print("İlk 10 değer:")
print(embedding[:10])