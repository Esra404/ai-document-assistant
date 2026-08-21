import { useState } from "react";
import { Sparkles, Send, Loader2, FileSearch } from "lucide-react";
import { askQuestion } from "../api/documents";

function scoreToPercent(score) {
  return Math.max(0, Math.min(1, score)) * 100;
}

export default function AskQuestion({ documentId }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAsk(e) {
    e.preventDefault();
    setError("");
    setAnswer(null);
    setLoading(true);

    try {
      const response = await askQuestion(documentId, question);
      setAnswer(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Soru sorulamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-xl backdrop-blur-md">
        <h2 className="mb-4 text-base font-semibold text-zinc-100">
          Belgeye Soru Sor
        </h2>

        <form onSubmit={handleAsk} className="flex flex-col gap-3 sm:flex-row">
          <textarea
            rows={1}
            placeholder="Hangi programlama dillerini biliyorum?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            className="flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none ring-purple-500/40 transition focus:border-purple-500/60 focus:ring-2"
          />
          <button
            type="submit"
            disabled={loading || !documentId}
            className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Sor
          </button>
        </form>

        {!documentId && (
          <p className="mt-3 text-sm text-zinc-500">
            Önce soldan bir PDF yükle veya seç.
          </p>
        )}
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      </div>

      {answer && (
        <>
          <div className="rounded-2xl border border-purple-500/30 bg-zinc-900/80 p-6 shadow-xl ring-1 ring-purple-500/30 backdrop-blur-md">
            <div className="mb-3 flex items-center gap-2 text-purple-400">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                AI Cevabı
              </span>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-100">
              {answer.answer}
            </p>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2 text-zinc-400">
              <FileSearch className="h-4 w-4" />
              <span className="text-sm font-medium">
                İlgili Bölümler ({answer.sources.length})
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {answer.sources.map((source, index) => {
                const percent = scoreToPercent(source.score);
                return (
                  <div
                    key={source.chunk_id}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 backdrop-blur-md"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">
                        Bölüm {source.chunk_index ?? index + 1}
                      </span>
                      <span className="text-xs font-semibold text-purple-400">
                        %{percent.toFixed(0)}
                      </span>
                    </div>

                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-600"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <p className="line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {source.content}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
