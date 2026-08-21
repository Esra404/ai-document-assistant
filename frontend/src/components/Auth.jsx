import { useState } from "react";
import { Mail, Lock, Loader2 } from "lucide-react";
import { registerUser, loginUser } from "../api/auth";

export default function Auth({ onLoggedIn }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      if (mode === "register") {
        await registerUser(email, password);
        setMode("login");
        setInfo("Kayıt başarılı, şimdi giriş yapabilirsin.");
      } else {
        const response = await loginUser(email, password);
        localStorage.setItem("access_token", response.data.access_token);
        onLoggedIn();
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur-md">
      <h1 className="mb-6 text-center text-lg font-semibold text-zinc-100">
        AI Document Assistant
      </h1>

      <div className="mb-6 flex rounded-lg border border-zinc-800 bg-zinc-950/60 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError("");
            setInfo("");
          }}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${
            mode === "login"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Giriş Yap
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
            setInfo("");
          }}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${
            mode === "register"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Kayıt Ol
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950/60 py-2.5 pl-10 pr-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none ring-purple-500/40 transition focus:border-purple-500/60 focus:ring-2"
          />
        </div>

        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950/60 py-2.5 pl-10 pr-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none ring-purple-500/40 transition focus:border-purple-500/60 focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Bekleyin..." : mode === "login" ? "Giriş Yap" : "Kayıt Ol"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      {info && <p className="mt-4 text-sm text-emerald-400">{info}</p>}
    </div>
  );
}
