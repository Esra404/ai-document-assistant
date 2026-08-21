import { useState } from "react";
import Auth from "./components/Auth";
import DocumentUpload from "./components/DocumentUpload";
import AskQuestion from "./components/AskQuestion";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("access_token")
  );
  const [documentId, setDocumentId] = useState(null);

  function handleLogout() {
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
    setDocumentId(null);
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
        <Auth onLoggedIn={() => setIsLoggedIn(true)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">
            AI Document Assistant
          </h1>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors"
          >
            Çıkış Yap
          </button>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-4">
            <DocumentUpload
              activeDocumentId={documentId}
              onSelectDocument={setDocumentId}
            />
          </div>
          <div className="lg:col-span-8">
            <AskQuestion documentId={documentId} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;


