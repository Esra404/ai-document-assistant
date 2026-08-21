# 🤖 AI Document Assistant

PDF belgelerine AI ile sorular sorabildiğin ve cevapları belge içeriğinden alan akıllı asistan. **RAG (Retrieval-Augmented Generation)** mimarisiyle çalışır: belge önce parçalanır (chunking), her parça embedding'e çevrilir, soru geldiğinde en alakalı parçalar similarity search ile bulunur ve NVIDIA'nın barındırdığı LLM'e context olarak verilerek belgeye dayalı, halüsinasyonu düşük cevaplar üretilir.

![Status](https://img.shields.io/badge/Status-MVP-green)
![Python](https://img.shields.io/badge/Python-3.12+-blue)
![React](https://img.shields.io/badge/React-19-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.141-green)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-38bdf8)

## ✨ Özellikler

### 🔐 Kullanıcı Yönetimi
- JWT tabanlı authentication (`python-jose`)
- Güvenli şifre hash'leme (`bcrypt` / passlib)
- Kayıt ol, giriş yap, `me` endpoint'i ile oturum doğrulama

### 📄 PDF İşleme
- PDF yükleme (`PyMuPDF` ile metin çıkarma)
- Akıllı chunking (overlap'li metin parçalama)
- Belge listeleme ve silme (dosya + chunk'larıyla birlikte)

### 🧠 RAG Pipeline (Embedding + Similarity Search)
- `sentence-transformers` (`all-MiniLM-L6-v2`) ile her chunk için embedding üretimi
- Embedding'ler SQLite'da JSON olarak saklanır
- Soru geldiğinde cosine similarity ile en alakalı `top_k` chunk bulunur

### 🤖 AI Soru-Cevap
- NVIDIA NIM (OpenAI uyumlu API) üzerinden **Llama 3.1 70B Instruct** modeli
- Cevaplar yalnızca bulunan belge context'ine dayanır
- Kaynak gösterimi: hangi chunk'lardan, hangi skorla cevap üretildiği

### 🎨 Arayüz
- React + Vite + Tailwind CSS ile koyu tema, glassmorphism dashboard
- Sürükle-bırak PDF yükleme, belge listesi, cevap kartı ve ilgili bölüm (chunk) kartları

## 🏗️ Teknoloji Stack

### Backend
| Component | Teknoloji | Versiyon |
|-----------|-----------|---------|
| Framework | FastAPI | 0.141 |
| Server | Uvicorn | 0.52 |
| ORM | SQLAlchemy | 2.0 |
| Validation | Pydantic | 2.13 |
| Auth | python-jose (JWT) + passlib (bcrypt) | 3.5 / 1.7 |
| PDF Parsing | PyMuPDF (fitz) | 1.26 |
| Embedding | sentence-transformers (all-MiniLM-L6-v2) | 6.0 |
| LLM | NVIDIA NIM API (OpenAI SDK uyumlu) | openai 3.3 |
| Env Config | python-dotenv | 1.2 |

### Frontend
| Component | Teknoloji | Versiyon |
|-----------|-----------|---------|
| Framework | React | 19 |
| Build Tool | Vite | 8 |
| Styling | Tailwind CSS | 4 |
| HTTP Client | Axios | 1.19 |
| Icons | Lucide React | 1.33 |

### Database
- **SQLite** (`backend/database.db`) — geliştirme ve MVP için

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Python 3.12+
- Node.js 18+
- NVIDIA API key ([build.nvidia.com](https://build.nvidia.com))

### 1. Backend Kurulumu

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install fastapi uvicorn sqlalchemy pydantic python-jose passlib bcrypt PyMuPDF sentence-transformers openai python-dotenv

# .env dosyası oluştur
echo NVIDIA_API_KEY=nvapi-xxxxxxxxxxxx > .env
```

### 2. Backend Başlat

```bash
python -m uvicorn app.main:app --reload --port 8000
```

- **API**: http://127.0.0.1:8000
- **Swagger UI**: http://127.0.0.1:8000/docs

### 3. Frontend Kurulumu

```bash
cd frontend
npm install
npm run dev
```

- **App**: http://localhost:5173 (port doluysa Vite otomatik başka porta geçer)

### İlk Kullanım

1. Backend ve frontend'i yukarıdaki komutlarla başlat.
2. Frontend adresini tarayıcıda aç.
3. **Kayıt Ol** sekmesinden email + şifre ile hesap oluştur, sonra **Giriş Yap**.
4. Sol paneldeki alandan bir PDF sürükle-bırak ile yükle.
5. Sağ paneldeki soru kutusuna belgeyle ilgili bir soru yaz ve **Sor**'a bas.

## 🔌 API Endpoints

### Authentication (`/auth`)
```
POST /auth/register      { "email": "...", "password": "..." }
POST /auth/login         { "email": "...", "password": "..." } → { access_token }
GET  /auth/me            (Bearer token gerekli)
```

### Documents (`/documents`)
```
POST   /documents/upload           (multipart/form-data, file)
GET    /documents                  → kullanıcının belge listesi
GET    /documents/{id}/chunks      → belgenin chunk'ları
DELETE /documents/{id}             → belge + chunk'ları + dosyayı siler
POST   /documents/{id}/ask         { "question": "..." } → RAG cevabı + kaynaklar
```

## 🏗️ Proje Yapısı

```
ai-document-assistant/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry point + CORS
│   │   ├── database/database.py    # SQLAlchemy engine/session
│   │   ├── models/                 # User, Document, DocumentChunk
│   │   ├── schemas/                # Pydantic şemaları
│   │   ├── routes/                 # auth.py, documents.py
│   │   └── services/
│   │       ├── auth_service.py     # şifre hash & doğrulama
│   │       ├── jwt_service.py      # token üretimi
│   │       ├── auth_dependency.py  # get_current_user
│   │       ├── pdf_service.py      # PDF → metin
│   │       ├── chunk_service.py    # chunking + embedding kaydı
│   │       ├── embedding.py        # sentence-transformers wrapper
│   │       ├── search_service.py   # cosine similarity search
│   │       └── ai_service.py       # NVIDIA LLM entegrasyonu
│   ├── uploads/                    # yüklenen PDF'ler
│   └── database.db                 # SQLite veritabanı
│
└── frontend/
    ├── src/
    │   ├── main.jsx / App.jsx      # uygulama giriş noktası + dashboard layout
    │   ├── api/                    # client.js, auth.js, documents.js
    │   └── components/
    │       ├── Auth.jsx            # giriş / kayıt kartı
    │       ├── DocumentUpload.jsx  # sürükle-bırak yükleme + belge listesi
    │       └── AskQuestion.jsx     # soru-cevap + kaynak chunk kartları
    └── vite.config.js
```

## 🔑 Environment Variables

### Backend (`.env`)
```env
NVIDIA_API_KEY=nvapi-xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## 📚 Database Schema

### Users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL
);
```

### Documents
```sql
CREATE TABLE documents (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  filename VARCHAR NOT NULL,
  file_path VARCHAR NOT NULL,
  created_at DATETIME
);
```

### Document Chunks
```sql
CREATE TABLE document_chunks (
  id INTEGER PRIMARY KEY,
  document_id INTEGER REFERENCES documents(id),
  content TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  embedding TEXT   -- JSON olarak saklanan vektör
);
```

## 🐛 Troubleshooting

### Backend'e ulaşılamıyor
```bash
curl http://127.0.0.1:8000/
```
Yanıt yoksa `uvicorn` sürecinin çalıştığından ve `.venv` içinden başlatıldığından emin ol.

### CORS Hatası
`app/main.py` içindeki `CORSMiddleware` ayarını kontrol et; `allow_origin_regex` her `localhost` portuna izin verir.

### PDF Upload Hatası
- `uploads/` klasörünün var olduğunu kontrol et
- Dosyanın gerçekten `application/pdf` MIME tipinde olduğunu kontrol et

### AI Cevap Vermiyor / Timeout
- `NVIDIA_API_KEY`'in `.env`'de doğru tanımlı olduğunu kontrol et
- NVIDIA tarafındaki model fonksiyonu geçici olarak "DEGRADED" olabilir; `ai_service.py`'de farklı bir model id'si deneyerek doğrulanabilir

## 📈 Roadmap

- [ ] Konuşma geçmişi (çoklu soru-cevap oturumu)
- [ ] Çoklu belge üzerinde birleşik RAG
- [ ] PostgreSQL + Docker Compose desteği
- [ ] Taranmış (scanned) PDF'ler için OCR
- [ ] Streaming cevaplar

## 📝 License

MIT License

## 👤 Author

Geliştirici: Esra Durmaz
Tarih: 2026-08-20
