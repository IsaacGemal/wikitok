import { useEffect, useRef, useCallback, useState } from "react";
import { WikiCard } from "./components/WikiCard";
import { Loader2, Search, X, Download, Heart, Info, Github, Coffee } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { LanguageSelector } from "./components/LanguageSelector";
import { useLikedArticles } from "./contexts/LikedArticlesContext";
import { useWikiArticles } from "./hooks/useWikiArticles";

function App() {
  const [showAbout, setShowAbout] = useState(false);
  const [showLikes, setShowLikes] = useState(false);
  const { articles, loading, fetchArticles } = useWikiArticles();
  const { likedArticles, toggleLike } = useLikedArticles();
  const observerTarget = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && !loading) {
        fetchArticles();
      }
    },
    [loading, fetchArticles]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      threshold: 0.1,
      rootMargin: "100px",
    });

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [handleObserver]);

  useEffect(() => {
    fetchArticles();
  }, []);

  // Lock background scroll while a modal is open
  useEffect(() => {
    const open = showAbout || showLikes;
    if (open) {
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setShowAbout(false);
          setShowLikes(false);
        }
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    }
  }, [showAbout, showLikes]);

  const filteredLikedArticles = likedArticles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.extract.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExport = () => {
    const simplifiedArticles = likedArticles.map((article) => ({
      title: article.title,
      url: article.url,
      extract: article.extract,
      thumbnail: article.thumbnail?.source || null,
    }));

    const dataStr = JSON.stringify(simplifiedArticles, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

    const exportFileDefaultName = `wikitok-favorites-${new Date().toISOString().split("T")[0]
      }.json`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const navButton =
    "flex items-center justify-center h-9 w-9 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors";

  return (
    <div className="h-[100dvh] w-full bg-slate-950 text-white overflow-y-scroll snap-y snap-mandatory hide-scroll">
      {/* Top navigation */}
      <header className="fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 sm:px-5 py-3 bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
        <button
          onClick={() => window.location.reload()}
          className="pointer-events-auto text-xl font-extrabold tracking-tight text-white drop-shadow-md hover:opacity-80 transition-opacity"
        >
          WikiTok
        </button>

        <nav className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/10 bg-black/30 backdrop-blur-md p-1 shadow-lg shadow-black/20">
          <LanguageSelector />
          <button
            onClick={() => setShowLikes(true)}
            className={`${navButton} relative`}
            aria-label="View liked articles"
            title="Likes"
          >
            <Heart className="w-[18px] h-[18px]" />
            {likedArticles.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-white text-[10px] font-semibold text-slate-900">
                {likedArticles.length > 99 ? "99+" : likedArticles.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowAbout(true)}
            className={navButton}
            aria-label="About WikiTok"
            title="About"
          >
            <Info className="w-[18px] h-[18px]" />
          </button>
        </nav>
      </header>

      {/* About modal */}
      {showAbout && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowAbout(false)}
        >
          <div
            className="relative w-full max-w-md max-h-[85dvh] overflow-y-auto hide-scroll rounded-3xl ring-1 ring-white/10 border-t border-white/15 bg-zinc-900/70 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl shadow-black/60 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowAbout(false)}
              className="absolute top-4 right-4 flex items-center justify-center h-8 w-8 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-2xl font-bold tracking-tight mb-2">
              WikiTok
            </h2>
            <p className="text-white/70 leading-relaxed mb-6">
              A TikTok-style interface for endlessly exploring random Wikipedia
              articles. Swipe, discover, and save what you love.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href="https://github.com/IsaacGemal/wikitok"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 transition-colors"
              >
                <Github className="w-4 h-4" />
                View on GitHub
              </a>
              <a
                href="https://buymeacoffee.com/aizk"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 transition-colors"
              >
                <Coffee className="w-4 h-4" />
                Buy me a coffee
              </a>
            </div>
            <p className="text-xs text-white/40 mt-6 text-center">
              Made with ❤️ by{" "}
              <a
                href="https://x.com/Aizkmusic"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white underline-offset-2 hover:underline"
              >
                @Aizkmusic
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Likes modal */}
      {showLikes && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowLikes(false)}
        >
          <div
            className="relative w-full max-w-lg sm:max-w-2xl h-[85dvh] sm:h-[80vh] flex flex-col rounded-3xl ring-1 ring-white/10 border-t border-white/15 bg-zinc-900/70 backdrop-blur-2xl p-5 sm:p-6 shadow-2xl shadow-black/60 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowLikes(false)}
              className="absolute top-4 right-4 flex items-center justify-center h-8 w-8 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-10">
              <h2 className="text-xl font-bold tracking-tight">Liked Articles</h2>
              <span className="text-sm text-white/40">{likedArticles.length}</span>
              {likedArticles.length > 0 && (
                <button
                  onClick={handleExport}
                  className="ml-auto flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                  title="Export liked articles"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              )}
            </div>

            <div className="relative mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search liked articles..."
                className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/40 px-4 py-2.5 pl-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent transition"
              />
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 -mr-2 pr-2 hide-scroll">
              {filteredLikedArticles.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-2">
                  <Heart className="w-10 h-10 text-white/15" />
                  <p className="text-white/50">
                    {searchQuery
                      ? "No matches found."
                      : "No liked articles yet."}
                  </p>
                  {!searchQuery && (
                    <p className="text-sm text-white/30">
                      Double-tap a card or tap the heart to save it.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredLikedArticles.map((article) => (
                    <div
                      key={`${article.pageid}-${Date.now()}`}
                      className="flex gap-4 items-start group rounded-2xl p-2.5 hover:bg-white/5 transition-colors"
                    >
                      {article.thumbnail ? (
                        <img
                          src={article.thumbnail.source}
                          alt={article.title}
                          className="w-16 h-16 object-cover rounded-xl shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-white/5 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold leading-snug hover:text-white/70 transition-colors line-clamp-1"
                          >
                            {article.title}
                          </a>
                          <button
                            onClick={() => toggleLike(article)}
                            className="shrink-0 text-white/40 hover:text-white p-1 rounded-full md:opacity-0 md:group-hover:opacity-100 transition"
                            aria-label="Remove from likes"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-white/50 line-clamp-2 mt-0.5">
                          {article.extract}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {articles.map((article) => (
        <WikiCard key={article.pageid} article={article} />
      ))}
      <div ref={observerTarget} className="h-10 -mt-1" />
      {loading && (
        <div className="h-[100dvh] w-full flex items-center justify-center gap-2 text-white/70">
          <Loader2 className="h-6 w-6 animate-spin text-white" />
          <span>Loading articles…</span>
        </div>
      )}
      <Analytics />
    </div>
  );
}

export default App;
