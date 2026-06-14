import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Search, HeartPulse, ArrowRight, FileText } from "lucide-react";

export default function HealthHelp() {
  const [data,     setData]     = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("all");

  /* ── Expanded article modal ── */
  const [selected, setSelected] = useState(null);

  /* ── Fetch ── */
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res  = await fetch("http://localhost:5000/api/articles");
        const json = await res.json();
        setData(json);
        setFiltered(json);
      } catch {
        setError("Failed to load articles.");
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  /* ── Filter ── */
  useEffect(() => {
    let temp = [...data];
    if (category !== "all") temp = temp.filter(a => a.condition === category);
    if (search)
      temp = temp.filter(
        a =>
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.content.toLowerCase().includes(search.toLowerCase())
      );
    setFiltered(temp);
  }, [search, category, data]);

  const conditions = ["all", ...new Set(data.map(a => a.condition))];

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-10">

        {/* ── Page header ── */}
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-2">
            Resources
          </p>
          <div className="flex items-center gap-3">
            <HeartPulse className="w-7 h-7 text-yellow-500" />
            <h1 className="text-4xl font-bold text-white tracking-tight">
              Health Help
            </h1>
          </div>
          <p className="text-sm text-neutral-500 mt-1 font-light">
            Curated articles on conditions, dietary advice, and food safety
          </p>
        </div>

        {/* ── Search + Filter ── */}
        <div className="flex flex-col sm:flex-row gap-3">

          {/* Search input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
            <input
              placeholder="Search articles…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded text-sm text-white placeholder-neutral-600 pl-10 pr-4 py-2.5 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/10 transition-all"
            />
          </div>

          {/* Category select */}
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded text-sm text-neutral-300 px-4 py-2.5 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/10 transition-all cursor-pointer"
          >
            {conditions.map(c => (
              <option key={c} value={c} className="bg-neutral-900">
                {c === "all" ? "All Conditions" : c}
              </option>
            ))}
          </select>

          {/* Results count */}
          {!loading && !error && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-500 font-light whitespace-nowrap">
              <FileText className="w-3.5 h-3.5 text-yellow-500" />
              <span>
                <span className="text-white font-medium">{filtered.length}</span> article{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>

        {/* ── Loading ── */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="flex gap-1.5">
              {[0, 1, 2].map(i => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full bg-yellow-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <p className="text-xs text-neutral-600 tracking-widest uppercase">Loading…</p>
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <p className="text-center py-20 text-sm text-red-400">{error}</p>
        )}

        {/* ── Empty ── */}
        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-neutral-600">
            <Search className="w-8 h-8" />
            <p className="text-sm tracking-wide">No articles found</p>
            <button
              onClick={() => { setSearch(""); setCategory("all"); }}
              className="text-xs text-yellow-500 underline underline-offset-2 hover:text-yellow-400 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* ── Article grid ── */}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(a => (
              <div
                key={a._id}
                className="relative flex flex-col bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all duration-200 hover:border-yellow-500/30 hover:shadow-lg hover:shadow-black/40"
              >
                {/* Top accent line */}
                <span className="absolute top-0 left-0 right-0 h-px bg-yellow-500/30 group-hover:bg-yellow-500/60 transition-colors" />

                <div className="flex flex-col flex-1 px-6 py-5 space-y-3">

                  {/* Condition badge */}
                  <span className="self-start text-[11px] font-semibold tracking-[0.12em] uppercase px-2.5 py-1 rounded border border-yellow-500/30 text-yellow-400 bg-yellow-500/5">
                    {a.condition}
                  </span>

                  {/* Title */}
                  <h3 className="text-base font-bold text-white leading-snug line-clamp-2">
                    {a.title}
                  </h3>

                  {/* Content preview */}
                  <p className="text-sm text-neutral-500 font-light leading-relaxed line-clamp-3 flex-1">
                    {a.content}
                  </p>

                  {/* Read more */}
                  <button
                    onClick={() => setSelected(a)}
                    className="self-start mt-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-yellow-500 hover:text-yellow-400 transition-colors group/btn"
                  >
                    Read More
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}

      </main>

      {/* ── Article modal ── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-xl bg-neutral-900 border border-neutral-700 rounded-lg shadow-2xl max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Top gold bar */}
            <span className="absolute top-0 left-0 right-0 h-0.5 bg-yellow-500 rounded-t-lg" />

            <div className="px-8 py-7 space-y-4">

              <span className="inline-block text-[11px] font-semibold tracking-[0.12em] uppercase px-2.5 py-1 rounded border border-yellow-500/30 text-yellow-400 bg-yellow-500/5">
                {selected.condition}
              </span>

              <h2 className="text-xl font-bold text-white leading-snug">
                {selected.title}
              </h2>

              <div className="h-px bg-neutral-800" />

              <p className="text-sm text-neutral-400 font-light leading-loose">
                {selected.content}
              </p>

              <button
                onClick={() => setSelected(null)}
                className="mt-2 flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-neutral-950 text-xs font-bold tracking-widest uppercase rounded transition-colors"
              >
                Close
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}