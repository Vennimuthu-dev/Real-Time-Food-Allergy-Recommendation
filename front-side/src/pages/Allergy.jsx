import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { AlertTriangle, Utensils, Leaf, ShieldAlert } from "lucide-react";

const SEVERITY_STYLES = {
  High:   { badge: "border-red-500/40 text-red-400 bg-red-500/5",   dot: "bg-red-500"     },
  Medium: { badge: "border-yellow-500/40 text-yellow-400 bg-yellow-500/5", dot: "bg-yellow-500" },
  Low:    { badge: "border-emerald-500/40 text-emerald-400 bg-emerald-500/5", dot: "bg-emerald-500" },
};

const getSeverityStyle = (severity = "") => {
  const key = severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase();
  return SEVERITY_STYLES[key] || SEVERITY_STYLES.Low;
};

function TagList({ items = [] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={i}
          className="text-xs px-2.5 py-1 rounded bg-neutral-800 border border-neutral-700 text-neutral-400 font-light"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function Allergy() {
  const [list,    setList]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/allergies")
      .then(r => r.json())
      .then(data => { setList(data); setLoading(false); })
      .catch(() => { setError("Failed to load allergy data."); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-10">

        {/* ── Page header ── */}
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-2">
            Knowledge Base
          </p>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Allergy Guide
          </h1>
          <p className="text-sm text-neutral-500 mt-1 font-light">
            Detailed reference for common food allergies, symptoms, and safe alternatives
          </p>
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

        {/* ── Summary bar ── */}
        {!loading && !error && (
          <div className="flex items-center gap-3 px-5 py-3.5 bg-neutral-900 border border-neutral-800 rounded text-sm text-neutral-400 font-light">
            <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
            <span>
              Showing <span className="text-white font-medium">{list.length}</span> known allergen
              {list.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {/* ── Allergy cards ── */}
        {!loading && !error && (
          <div className="space-y-4">
            {list.map((a) => {
              const sev = getSeverityStyle(a.severity);
              return (
                <div
                  key={a._id}
                  className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all duration-200 hover:border-yellow-500/30 hover:shadow-lg hover:shadow-black/40"
                >
                  {/* Left accent bar */}
                  <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${sev.dot}`} />

                  <div className="px-7 py-6 space-y-5">

                    {/* Header row */}
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-bold text-white tracking-tight">
                        {a.name}
                      </h3>
                      <span className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase px-2.5 py-1 rounded border ${sev.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
                        {a.severity}
                      </span>
                    </div>

                    {/* Three info rows */}
                    <div className="grid md:grid-cols-3 gap-6 pt-1 border-t border-neutral-800">

                      {/* Symptoms */}
                      <div className="space-y-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-yellow-500">
                          <AlertTriangle className="w-3 h-3" />
                          Symptoms
                        </p>
                        <TagList items={a.symptoms} />
                      </div>

                      {/* Avoid Foods */}
                      <div className="space-y-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-red-400">
                          <Utensils className="w-3 h-3" />
                          Avoid Foods
                        </p>
                        <TagList items={a.avoidFoods} />
                      </div>

                      {/* Alternatives */}
                      <div className="space-y-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-emerald-400">
                          <Leaf className="w-3 h-3" />
                          Alternatives
                        </p>
                        <TagList items={a.alternatives} />
                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}