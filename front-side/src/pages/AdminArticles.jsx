import { useState, useEffect } from "react";
import { FileText, Plus, Trash2, Eye, EyeOff, CheckCircle, AlertTriangle, X } from "lucide-react";

const EMPTY_FORM = { title: "", condition: "", content: "", status: "published" };

function Toast({ message, onClose }) {
  if (!message) return null;
  const isError = message.toLowerCase().includes("fail") || message.toLowerCase().includes("error");
  return (
    <div className={`flex items-center justify-between gap-4 px-4 py-3 rounded border text-sm ${
      isError
        ? "bg-red-500/5 border-red-500/30 text-red-400"
        : "bg-emerald-500/5 border-emerald-500/30 text-emerald-400"
    }`}>
      <div className="flex items-center gap-2">
        {isError ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
        {message}
      </div>
      <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function AdminArticles() {
  const [list,       setList]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting,   setDeleting]   = useState(null);
  const [message,    setMessage]    = useState("");
  const [expanded,   setExpanded]   = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(""), 3500); };

  /* ── Fetch ── */
  const load = async () => {
    setLoading(true);
    try {
      const data = await fetch("http://localhost:5000/api/articles").then(r => r.json());
      setList(data);
    } catch { showMsg("Failed to load articles"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  /* ── Submit ── */
  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("http://localhost:5000/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      showMsg("Article published successfully");
      setForm(EMPTY_FORM);
      load();
    } catch { showMsg("Failed to publish article"); }
    finally { setSubmitting(false); }
  };

  /* ── Delete ── */
  const remove = async id => {
    if (!window.confirm("Delete this article?")) return;
    setDeleting(id);
    try {
      await fetch(`http://localhost:5000/api/articles/${id}`, { method: "DELETE" });
      showMsg("Article deleted");
      load();
    } catch { showMsg("Delete failed"); }
    finally { setDeleting(null); }
  };

  /* ── Field helper ── */
  const Field = ({ label, fieldKey, placeholder, required = false }) => (
    <div>
      <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
        {label}
      </label>
      <input
        placeholder={placeholder || label}
        value={form[fieldKey]}
        onChange={e => setForm({ ...form, [fieldKey]: e.target.value })}
        required={required}
        className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded text-sm text-white placeholder-neutral-700 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all"
      />
    </div>
  );

  const publishedCount = list.filter(a => a.status === "published").length;
  const draftCount     = list.length - publishedCount;

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Admin</p>
        <h1 className="text-3xl font-bold text-white tracking-tight">Articles</h1>
        <p className="text-sm text-neutral-500 mt-1 font-light">Publish and manage health articles for the knowledge base</p>
      </div>

      {/* ── Toast ── */}
      <Toast message={message} onClose={() => setMessage("")} />

      {/* ── Two-column layout ── */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">

        {/* ── Form (2/5) ── */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded p-6">

          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-neutral-800">
            <div className="w-7 h-7 bg-emerald-500/10 rounded flex items-center justify-center">
              <Plus className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-sm font-bold text-white tracking-wide">Publish Article</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <Field label="Title"     fieldKey="title"     placeholder="Article title…"     required />
            <Field label="Condition" fieldKey="condition" placeholder="e.g., Diabetes, Hypertension" required />

            {/* Content textarea */}
            <div>
              <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
                Content
              </label>
              <textarea
                placeholder="Write your article content…"
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                required
                rows={6}
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded text-sm text-white placeholder-neutral-700 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all resize-none leading-relaxed"
              />
              <p className="text-[10px] text-neutral-600 mt-1">{form.content.length} characters</p>
            </div>

            {/* Status toggle */}
            <div>
              <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
                Status
              </label>
              <div className="flex gap-2">
                {["published", "draft"].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm({ ...form, status: s })}
                    className={`flex-1 py-2 text-xs font-semibold tracking-[0.1em] uppercase rounded border transition-all ${
                      form.status === s
                        ? s === "published"
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "bg-neutral-800 border-neutral-600 text-neutral-300"
                        : "bg-transparent border-neutral-800 text-neutral-600 hover:border-neutral-700 hover:text-neutral-400"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-500/40 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs tracking-widest uppercase rounded transition-all mt-2"
            >
              {submitting
                ? <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                : <FileText className="w-4 h-4" />}
              {submitting ? "Publishing…" : "Publish Article"}
            </button>
          </form>
        </div>

        {/* ── List (3/5) ── */}
        <div className="lg:col-span-3 space-y-4">

          {/* Summary pills */}
          {!loading && (
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span><span className="text-white font-semibold">{list.length}</span> total</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span><span className="text-white font-semibold">{publishedCount}</span> published</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
                <EyeOff className="w-3.5 h-3.5 text-neutral-500" />
                <span><span className="text-white font-semibold">{draftCount}</span> drafts</span>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-16 gap-2">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-2 h-2 rounded-full bg-yellow-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && list.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-2 text-neutral-600 bg-neutral-900 border border-neutral-800 rounded">
              <FileText className="w-7 h-7" />
              <p className="text-sm">No articles published yet</p>
            </div>
          )}

          {/* Article cards */}
          {!loading && list.map(a => {
            const isExpanded = expanded === a._id;
            const isDraft    = a.status === "draft";

            return (
              <div
                key={a._id}
                className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all hover:border-neutral-700"
              >
                {/* Emerald left accent */}
                <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${isDraft ? "bg-neutral-600" : "bg-emerald-500"}`} />

                <div className="px-5 py-4 space-y-3">

                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{a.title}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {/* Condition badge */}
                        <span className="text-[11px] font-semibold tracking-[0.1em] uppercase px-2 py-0.5 rounded border border-yellow-500/30 bg-yellow-500/5 text-yellow-400">
                          {a.condition}
                        </span>
                        {/* Status badge */}
                        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.1em] uppercase px-2 py-0.5 rounded border ${
                          isDraft
                            ? "border-neutral-700 bg-neutral-800 text-neutral-500"
                            : "border-emerald-500/30 bg-emerald-500/5 text-emerald-400"
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${isDraft ? "bg-neutral-500" : "bg-emerald-500"}`} />
                          {a.status || "published"}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setExpanded(isExpanded ? null : a._id)}
                        className="p-1.5 rounded border border-transparent text-neutral-600 hover:border-neutral-700 hover:text-neutral-300 transition-all"
                        title={isExpanded ? "Collapse" : "Read content"}
                      >
                        {isExpanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => remove(a._id)}
                        disabled={deleting === a._id}
                        className="p-1.5 rounded border border-transparent text-neutral-600 hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-400 transition-all disabled:opacity-40"
                        title="Delete"
                      >
                        {deleting === a._id
                          ? <span className="w-3.5 h-3.5 border border-red-400 border-t-transparent rounded-full animate-spin block" />
                          : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Content preview / expanded */}
                  {a.content && (
                    <div className="pt-3 border-t border-neutral-800">
                      <p className={`text-xs text-neutral-500 font-light leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                        {a.content}
                      </p>
                      {a.content.length > 120 && (
                        <button
                          onClick={() => setExpanded(isExpanded ? null : a._id)}
                          className="text-[11px] text-yellow-500 hover:text-yellow-400 mt-1.5 transition-colors"
                        >
                          {isExpanded ? "Show less ↑" : "Read more ↓"}
                        </button>
                      )}
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}