import { useEffect, useState } from "react";
import { AlertTriangle, Plus, Trash2, Utensils, Leaf, CheckCircle, X } from "lucide-react";

const SEVERITY = {
  High:   { badge: "border-red-500/30 bg-red-500/5 text-red-400",     dot: "bg-red-500",     bar: "bg-red-500"     },
  Medium: { badge: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400", dot: "bg-yellow-500", bar: "bg-yellow-500" },
  Low:    { badge: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400", dot: "bg-emerald-500", bar: "bg-emerald-500" },
};
const getSev = (s = "Low") => SEVERITY[s] || SEVERITY.Low;

const EMPTY_FORM = { name: "", symptoms: "", avoidFoods: "", alternatives: "", severity: "Low" };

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
        {isError
          ? <AlertTriangle className="w-4 h-4 shrink-0" />
          : <CheckCircle className="w-4 h-4 shrink-0" />}
        {message}
      </div>
      <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function TagList({ items = [] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, i) => (
        <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-400">
          {item}
        </span>
      ))}
    </div>
  );
}

export default function AdminAllergy() {
  const [list,     setList]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [message,  setMessage]  = useState("");
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form,     setForm]     = useState(EMPTY_FORM);

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(""), 3500); };

  /* ── Fetch ── */
  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await fetch("http://localhost:5000/api/allergies").then(r => r.json());
      setList(data);
    } catch { showMsg("Error loading allergies"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  /* ── Submit ── */
  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("http://localhost:5000/api/allergies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          symptoms:     form.symptoms.split(",").map(i => i.trim()).filter(Boolean),
          avoidFoods:   form.avoidFoods.split(",").map(i => i.trim()).filter(Boolean),
          alternatives: form.alternatives.split(",").map(i => i.trim()).filter(Boolean),
        }),
      });
      showMsg("Allergy added successfully");
      setForm(EMPTY_FORM);
      fetchData();
    } catch { showMsg("Failed to add allergy"); }
    finally { setSubmitting(false); }
  };

  /* ── Delete ── */
  const remove = async id => {
    if (!window.confirm("Delete this allergy record?")) return;
    setDeleting(id);
    try {
      await fetch(`http://localhost:5000/api/allergies/${id}`, { method: "DELETE" });
      showMsg("Deleted successfully");
      fetchData();
    } catch { showMsg("Delete failed"); }
    finally { setDeleting(null); }
  };

  /* ── Field helper ── */
  const field = (placeholder, key, hint) => (
    <div>
      <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
        {placeholder}
      </label>
      <input
        placeholder={hint || placeholder}
        value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        required
        className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded text-sm text-white placeholder-neutral-700 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all"
      />
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Admin</p>
        <h1 className="text-3xl font-bold text-white tracking-tight">Allergy Manager</h1>
        <p className="text-sm text-neutral-500 mt-1 font-light">Add, view, and delete allergy records from the knowledge base</p>
      </div>

      {/* ── Toast ── */}
      <Toast message={message} onClose={() => setMessage("")} />

      {/* ── Two-column layout ── */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">

        {/* ── Add form (2/5) ── */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded p-6">

          {/* Form header */}
          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-neutral-800">
            <div className="w-7 h-7 bg-yellow-500/10 rounded flex items-center justify-center">
              <Plus className="w-4 h-4 text-yellow-400" />
            </div>
            <h2 className="text-sm font-bold text-white tracking-wide">Add New Allergy</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {field("Allergy Name",   "name",         "e.g., Peanut, Gluten")}
            {field("Symptoms",       "symptoms",     "Comma separated values")}
            {field("Avoid Foods",    "avoidFoods",   "Comma separated values")}
            {field("Alternatives",   "alternatives", "Comma separated values")}

            {/* Severity */}
            <div>
              <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
                Severity
              </label>
              <select
                value={form.severity}
                onChange={e => setForm({ ...form, severity: e.target.value })}
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded text-sm text-white outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Preview severity */}
            {form.severity && (
              <div className={`flex items-center gap-2 px-3 py-2 rounded border ${getSev(form.severity).badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${getSev(form.severity).dot}`} />
                <span className="text-xs font-medium">{form.severity} severity selected</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-500/40 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs tracking-widest uppercase rounded transition-all mt-2"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {submitting ? "Adding…" : "Add Allergy"}
            </button>
          </form>
        </div>

        {/* ── List (3/5) ── */}
        <div className="lg:col-span-3 space-y-4">

          {/* Count */}
          {!loading && (
            <div className="flex items-center gap-2 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded w-fit text-xs text-neutral-400">
              <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
              <span><span className="text-white font-semibold">{list.length}</span> allergy record{list.length !== 1 ? "s" : ""}</span>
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
              <AlertTriangle className="w-7 h-7" />
              <p className="text-sm">No allergy records yet</p>
            </div>
          )}

          {/* Cards */}
          {!loading && list.map(a => {
            const sev = getSev(a.severity);
            return (
              <div
                key={a._id}
                className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all hover:border-neutral-700"
              >
                {/* Left accent */}
                <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${sev.bar}`} />

                <div className="px-5 py-4 space-y-3">

                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold text-white">{a.name}</h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase px-2 py-0.5 rounded border ${sev.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
                        {a.severity}
                      </span>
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

                  {/* Detail rows */}
                  <div className="space-y-2 pt-2 border-t border-neutral-800">

                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-yellow-500 mb-1.5">
                        <AlertTriangle className="w-3 h-3" /> Symptoms
                      </p>
                      <TagList items={a.symptoms} />
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-red-400 mb-1.5">
                        <Utensils className="w-3 h-3" /> Avoid Foods
                      </p>
                      <TagList items={a.avoidFoods} />
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-emerald-400 mb-1.5">
                        <Leaf className="w-3 h-3" /> Alternatives
                      </p>
                      <TagList items={a.alternatives} />
                    </div>

                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}