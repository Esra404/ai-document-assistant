import { useEffect, useRef, useState } from "react";
import { UploadCloud, FileText, Trash2, Loader2 } from "lucide-react";
import { uploadDocument, listDocuments, deleteDocument } from "../api/documents";

export default function DocumentUpload({ activeDocumentId, onSelectDocument }) {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  async function refreshDocuments(selectId) {
    try {
      const response = await listDocuments();
      setDocuments(response.data);
      if (selectId) {
        onSelectDocument(selectId);
      } else if (!activeDocumentId && response.data.length > 0) {
        onSelectDocument(response.data[response.data.length - 1].id);
      }
    } catch {
      // sessiz geç, listeleme kritik değil
    }
  }

  useEffect(() => {
    refreshDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFile(file) {
    if (!file || file.type !== "application/pdf") {
      setError("Sadece PDF dosyaları yüklenebilir.");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const response = await uploadDocument(file);
      await refreshDocuments(response.data.document_id);
    } catch (err) {
      setError(err.response?.data?.detail || "Yükleme başarısız.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(documentId) {
    try {
      await deleteDocument(documentId);
      if (activeDocumentId === documentId) {
        onSelectDocument(null);
      }
      await refreshDocuments();
    } catch (err) {
      setError(err.response?.data?.detail || "Silme başarısız.");
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-xl backdrop-blur-md">
      <h2 className="mb-4 text-base font-semibold text-zinc-100">PDF Yükle</h2>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
          dragActive
            ? "border-purple-500 bg-purple-500/10"
            : "border-zinc-700 hover:border-zinc-600 hover:bg-zinc-950/40"
        }`}
      >
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
        ) : (
          <UploadCloud className="h-8 w-8 text-zinc-500" />
        )}
        <p className="text-sm text-zinc-300">
          {uploading
            ? "Yükleniyor..."
            : "Dosyanı buraya sürükle ya da tıklayarak seç"}
        </p>
        <p className="text-xs text-zinc-500">Yalnızca PDF</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-5 flex flex-col gap-2">
        {documents.length === 0 && (
          <p className="text-sm text-zinc-500">Henüz belge yüklenmedi.</p>
        )}

        {documents.map((doc) => (
          <div
            key={doc.id}
            onClick={() => onSelectDocument(doc.id)}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
              activeDocumentId === doc.id
                ? "border-purple-500/60 bg-purple-500/10"
                : "border-zinc-800 bg-zinc-950/40 hover:border-zinc-700"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-purple-400" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-200">
                  {doc.filename}
                </p>
                <p className="text-xs text-zinc-500">
                  {doc.chunk_count} chunk
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(doc.id);
              }}
              className="shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
