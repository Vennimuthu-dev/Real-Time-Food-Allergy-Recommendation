import { useEffect, useState } from "react";
import { Heart, Plus, Trash2, Utensils, Leaf, ShieldAlert, Sparkles, X, CheckCircle, AlertTriangle } from "lucide-react";

const EMPTY_FORM = { name: "", avoidFoods: "", recommendedFoods: "", riskNutrients: "", safeNutrients: "" };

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

function TagList({ items = [] }) {
  if (!items?.length) return <span className="text-xs text-neutral-600 italic">None listed</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, i) => (
        <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-400">
          {item.trim()}
        </span>
      ))}
    </div>
  );
}

const SECTIONS = [
  { key: "avoidFoods",       label: "Avoid Foods",        icon: Utensils,   color: "text-red-400"     },
  { key: "recommendedFoods", label: "Recommended Foods",  icon: Leaf,       color: "text-emerald-400" },
  { key: "riskNutrients",    label: "Risk Nutrients",     icon: ShieldAlert, color: "text-yellow-400" },
  { key: "safeNutrients",    label: "Safe Nutrients",     icon: Sparkles,   color: "text-blue-400"    },
];

export default function AdminCondition() {
  const [list,       setList]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting,   setDeleting]   = useState(null);
  const [message,    setMessage]    = useState("");
  const [form,       setForm]       = useState(EMPTY_FORM);

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(""), 3500); };

  /* ── Fetch ── */
  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await fetch("http://localhost:5000/api/conditions").then(r => r.json());
      setList(data);
    } catch { showMsg("Failed to load conditions"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  /* ── Submit ── */
  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("http://localhost:5000/api/conditions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          avoidFoods:       form.avoidFoods.split(",").map(i => i.trim()).filter(Boolean),
          recommendedFoods: form.recommendedFoods.split(",").map(i => i.trim()).filter(Boolean),
          riskNutrients:    form.riskNutrients.split(",").map(i => i.trim()).filter(Boolean),
          safeNutrients:    form.safeNutrients.split(",").map(i => i.trim()).filter(Boolean),
        }),
      });
      showMsg("Condition added successfully");
      setForm(EMPTY_FORM);
      fetchData();
    } catch { showMsg("Failed to add condition"); }
    finally { setSubmitting(false); }
  };

  /* ── Delete ── */
  const remove = async id => {
    if (!window.confirm("Delete this condition?")) return;
    setDeleting(id);
    try {
      await fetch(`http://localhost:5000/api/conditions/${id}`, { method: "DELETE" });
      showMsg("Deleted successfully");
      fetchData();
    } catch { showMsg("Delete failed"); }
    finally { setDeleting(null); }
  };

  /* ── Field helper ── */
  const Field = ({ label, fieldKey, placeholder }) => (
    <div>
      <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
        {label}
      </label>
      <input
        placeholder={placeholder || label}
        value={form[fieldKey]}
        onChange={e => setForm({ ...form, [fieldKey]: e.target.value })}
        required={fieldKey === "name"}
        className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded text-sm text-white placeholder-neutral-700 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all"
      />
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Admin</p>
        <h1 className="text-3xl font-bold text-white tracking-tight">Conditions</h1>
        <p className="text-sm text-neutral-500 mt-1 font-light">Manage health conditions, dietary restrictions and nutrient guidance</p>
      </div>

      {/* ── Toast ── */}
      <Toast message={message} onClose={() => setMessage("")} />

      {/* ── Two-column layout ── */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">

        {/* ── Form (2/5) ── */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded p-6">

          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-neutral-800">
            <div className="w-7 h-7 bg-pink-500/10 rounded flex items-center justify-center">
              <Plus className="w-4 h-4 text-pink-400" />
            </div>
            <h2 className="text-sm font-bold text-white tracking-wide">Add New Condition</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <Field label="Condition Name" fieldKey="name" placeholder="e.g., Diabetes, Hypertension" />
            <Field label="Avoid Foods"       fieldKey="avoidFoods"       placeholder="Comma separated values" />
            <Field label="Recommended Foods" fieldKey="recommendedFoods" placeholder="Comma separated values" />
            <Field label="Risk Nutrients"    fieldKey="riskNutrients"    placeholder="Comma separated values" />
            <Field label="Safe Nutrients"    fieldKey="safeNutrients"    placeholder="Comma separated values" />

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-500/40 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs tracking-widest uppercase rounded transition-all mt-2"
            >
              {submitting
                ? <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                : <Plus className="w-4 h-4" />}
              {submitting ? "Adding…" : "Add Condition"}
            </button>
          </form>
        </div>

        {/* ── List (3/5) ── */}
        <div className="lg:col-span-3 space-y-4">

          {/* Count */}
          {!loading && (
            <div className="flex items-center gap-2 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded w-fit text-xs text-neutral-400">
              <Heart className="w-3.5 h-3.5 text-pink-400" />
              <span><span className="text-white font-semibold">{list.length}</span> condition{list.length !== 1 ? "s" : ""}</span>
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
              <Heart className="w-7 h-7" />
              <p className="text-sm">No conditions added yet</p>
            </div>
          )}

          {/* Cards */}
          {!loading && list.map(c => (
            <div
              key={c._id}
              className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all hover:border-neutral-700"
            >
              {/* Pink left accent bar */}
              <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-pink-500" />

              <div className="px-5 py-4 space-y-4">

                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 bg-pink-500/10 rounded flex items-center justify-center">
                      <Heart className="w-3.5 h-3.5 text-pink-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">{c.name}</h3>
                  </div>

                  <button
                    onClick={() => remove(c._id)}
                    disabled={deleting === c._id}
                    className="p-1.5 rounded border border-transparent text-neutral-600 hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-400 transition-all disabled:opacity-40"
                    title="Delete"
                  >
                    {deleting === c._id
                      ? <span className="w-3.5 h-3.5 border border-red-400 border-t-transparent rounded-full animate-spin block" />
                      : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Detail grid */}
                <div className="grid sm:grid-cols-2 gap-3 pt-3 border-t border-neutral-800">
                  {SECTIONS.map(({ key, label, icon: Icon, color }) => (
                    <div key={key}>
                      <p className={`flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${color} mb-1.5`}>
                        <Icon className="w-3 h-3" /> {label}
                      </p>
                      <TagList items={c[key]} />
                    </div>
                  ))}
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}