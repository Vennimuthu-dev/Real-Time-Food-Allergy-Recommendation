import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import {
  Users, AlertTriangle, HeartPulse, FileText,
  Cpu, ScanLine, Stethoscope, ChevronRight,
} from "lucide-react";

/* ── Stat card config ── */
const CARDS = [
  {
    label: "Users",
    key: "users",
    icon: Users,
    bar:  "bg-yellow-500",
    iconBg: "bg-yellow-500/10",
    iconColor: "text-yellow-400",
  },
  {
    label: "Allergies",
    key: "allergies",
    icon: AlertTriangle,
    bar:  "bg-red-500",
    iconBg: "bg-red-500/10",
    iconColor: "text-red-400",
  },
  {
    label: "Conditions",
    key: "conditions",
    icon: HeartPulse,
    bar:  "bg-pink-500",
    iconBg: "bg-pink-500/10",
    iconColor: "text-pink-400",
  },
  {
    label: "Articles",
    key: "articles",
    icon: FileText,
    bar:  "bg-emerald-500",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
  },
];

const MODELS = [
  { icon: Cpu,         text: "CNN model for food recognition"      },
  { icon: ScanLine,    text: "OCR model for ingredient detection"  },
  { icon: Stethoscope, text: "Rule-based medical decision engine"  },
];

const WORKFLOW = [
  "User uploads food image or name",
  "AI detects food & ingredients",
  "System checks user health profile",
  "Compares with allergy & condition DB",
  "Returns personalized safety result",
];

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [users, allergies, conditions, articles] = await Promise.all([
          fetch("http://localhost:5000/api/auth/users").then(r => r.json()),
          fetch("http://localhost:5000/api/allergies").then(r => r.json()),
          fetch("http://localhost:5000/api/conditions").then(r => r.json()),
          fetch("http://localhost:5000/api/articles").then(r => r.json()),
        ]);
        setStats({
          users:      users.length,
          allergies:  allergies.length,
          conditions: conditions.length,
          articles:   articles.length,
        });
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-10">

        {/* ── Page header ── */}
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-2">
            Overview
          </p>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-neutral-500 mt-1 font-light">
            AI-powered food safety intelligence platform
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
            <p className="text-xs text-neutral-600 tracking-widest uppercase">
              Loading data…
            </p>
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <p className="text-center py-20 text-sm text-red-400">{error}</p>
        )}

        {/* ── Stats + Overview ── */}
        {!loading && !error && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {CARDS.map(({ label, key, icon: Icon, bar, iconBg, iconColor }) => (
                <div
                  key={key}
                  className="relative bg-neutral-900 border border-neutral-800 rounded p-6 overflow-hidden group transition-all duration-200 hover:border-yellow-500/40 hover:shadow-lg hover:shadow-black/40"
                >
                  {/* Left accent bar */}
                  <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${bar}`} />

                  <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-neutral-500 mb-3">
                    {label}
                  </p>
                  <p className="text-4xl font-bold text-white mb-4">
                    {stats?.[key] ?? "—"}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className={`w-8 h-8 rounded ${iconBg} ${iconColor} flex items-center justify-center`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-800 group-hover:text-neutral-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>

            {/* Project overview card */}
            <div className="bg-neutral-900 border border-neutral-800 rounded p-10">

              <h2 className="text-2xl font-bold text-white mb-3">
                Project Overview
              </h2>
              <p className="text-sm text-neutral-500 font-light leading-relaxed max-w-2xl mb-8 pb-8 border-b border-neutral-800">
                This system is an AI-powered food safety analysis platform that determines
                whether a food is safe, moderate, or unsafe for a user based on their
                health profile and allergies.
              </p>

              <div className="grid md:grid-cols-2 gap-8">

                {/* Models used */}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-yellow-500 mb-4">
                    Models Used
                  </p>
                  <ul className="space-y-3">
                    {MODELS.map(({ icon: Icon, text }, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-neutral-400 font-light">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Workflow */}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-yellow-500 mb-4">
                    Workflow
                  </p>
                  <ol className="space-y-3">
                    {WORKFLOW.map((step, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-neutral-400 font-light">
                        <span className="w-5 h-5 shrink-0 flex items-center justify-center border border-neutral-700 rounded text-[10px] font-medium text-neutral-500 mt-0.5">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

              </div>
            </div>
          </>
        )}

      </main>
    </div>
  );
}