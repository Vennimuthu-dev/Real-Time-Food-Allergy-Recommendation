import { useState, useEffect } from "react";
import {
  Users, Heart, AlertTriangle, BarChart3,
  Settings, Menu, X, Calendar, Shield,
  FileText, LogOut, ChevronRight, TrendingUp
} from "lucide-react";

import AdminAllergy    from "./AdminAllergy";
import AdminCondition  from "./AdminCondition";
import AdminArticles   from "./AdminArticles";
import AdminUsers      from "./AdminUser";
import AdminSettings   from "./AdminSettings";

/* ── Sidebar nav items ── */
const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",       icon: BarChart3    },
  { id: "users",      label: "Users",            icon: Users        },
  { id: "allergies",  label: "Allergy Manager",  icon: AlertTriangle},
  { id: "conditions", label: "Conditions",       icon: Heart        },
  { id: "articles",   label: "Articles",         icon: FileText     },

];

/* ── Stat card config ── */
const CARD_CFG = [
  { key: "users",      label: "Total Users",      icon: Users,         bar: "bg-yellow-500", iconBg: "bg-yellow-500/10", iconColor: "text-yellow-400" },
  { key: "allergies",  label: "Allergies",         icon: AlertTriangle, bar: "bg-red-500",    iconBg: "bg-red-500/10",    iconColor: "text-red-400"    },
  { key: "conditions", label: "Conditions",        icon: Heart,         bar: "bg-pink-500",   iconBg: "bg-pink-500/10",   iconColor: "text-pink-400"   },
  { key: "articles",   label: "Articles",          icon: FileText,      bar: "bg-emerald-500",iconBg: "bg-emerald-500/10",iconColor: "text-emerald-400"},
];

/* ── Quick-action rows ── */
const QUICK_ACTIONS = [
  { label: "Manage Allergy Records",   sub: "View, add or edit allergy entries",   tab: "allergies",  icon: AlertTriangle, accent: "text-red-400"     },
  { label: "User Management",          sub: "Browse and moderate user accounts",   tab: "users",      icon: Users,         accent: "text-yellow-400"  },
  { label: "Health Conditions",        sub: "Update condition knowledge base",     tab: "conditions", icon: Heart,         accent: "text-pink-400"    },
  { label: "Article Library",          sub: "Publish and manage health articles",  tab: "articles",   icon: FileText,      accent: "text-emerald-400" },
];

function StatCard({ label, value, icon: Icon, bar, iconBg, iconColor }) {
  return (
    <div className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all duration-200 hover:border-yellow-500/30 hover:shadow-lg hover:shadow-black/40 p-6">
      <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${bar}`} />
      <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-neutral-500 mb-2">{label}</p>
      <p className="text-4xl font-bold text-white mb-4">{value}</p>
      <div className="flex items-center justify-between">
        <div className={`w-8 h-8 rounded ${iconBg} ${iconColor} flex items-center justify-center`}>
          <Icon className="w-4 h-4" />
        </div>
        <TrendingUp className="w-3.5 h-3.5 text-neutral-800 group-hover:text-neutral-600 transition-colors" />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [activeTab,    setActiveTab]    = useState("dashboard");
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [stats,        setStats]        = useState({ users: 0, allergies: 0, conditions: 0, articles: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const [users, allergies, conditions, articles] = await Promise.all([
          fetch("http://localhost:5000/api/auth/users").then(r => r.json()),
          fetch("http://localhost:5000/api/allergies").then(r => r.json()),
          fetch("http://localhost:5000/api/conditions").then(r => r.json()),
          fetch("http://localhost:5000/api/articles").then(r => r.json()),
        ]);
        setStats({ users: users.length, allergies: allergies.length, conditions: conditions.length, articles: articles.length });
      } catch (err) { console.error(err); }
    };
    load();
  }, []);

  const handleLogout = () => { localStorage.clear(); window.location.href = "/"; };

  const navigate = (tab) => { setActiveTab(tab); setSidebarOpen(false); };

  /* ── Dashboard overview ── */
  const DashboardHome = () => (
    <div className="space-y-8">

      {/* Page header */}
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Overview</p>
        <h2 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h2>
        <p className="text-sm text-neutral-500 mt-1 font-light">System statistics and quick access to management tools</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {CARD_CFG.map(c => (
          <StatCard key={c.key} label={c.label} value={stats[c.key]} icon={c.icon}
            bar={c.bar} iconBg={c.iconBg} iconColor={c.iconColor} />
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-neutral-900 border border-neutral-800 rounded p-6">
        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-yellow-500 mb-4">Quick Actions</p>
        <div className="divide-y divide-neutral-800">
          {QUICK_ACTIONS.map(a => (
            <button
              key={a.tab}
              onClick={() => navigate(a.tab)}
              className="w-full flex items-center justify-between px-4 py-4 hover:bg-neutral-800/50 transition-colors group rounded"
            >
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded bg-neutral-800 flex items-center justify-center ${a.accent}`}>
                  <a.icon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white">{a.label}</p>
                  <p className="text-xs text-neutral-500 font-light">{a.sub}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-700 group-hover:text-yellow-400 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "allergies":  return <AdminAllergy  />;
      case "users":      return <AdminUsers    />;
      case "conditions": return <AdminCondition/>;
      case "articles":   return <AdminArticles />;
     
      default:           return <DashboardHome />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex">

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-60 bg-neutral-950 border-r border-neutral-800
        flex flex-col transition-transform duration-200
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
      `}>

        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-yellow-500 rounded flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-neutral-950" />
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">SafeEats</p>
              <p className="text-[10px] text-neutral-600 tracking-wider">Admin Panel</p>
            </div>
          </div>
          <button className="lg:hidden text-neutral-500 hover:text-white transition-colors" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-left transition-all duration-150 group ${
                  active
                    ? "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
                    : "text-neutral-500 hover:bg-neutral-900 hover:text-neutral-200 border border-transparent"
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${active ? "text-yellow-400" : "text-neutral-600 group-hover:text-neutral-400"}`} />
                <span className="text-xs font-medium tracking-wide">{item.label}</span>
                {active && <span className="ml-auto w-1 h-1 rounded-full bg-yellow-400" />}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-neutral-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded border border-transparent text-neutral-500 hover:bg-red-500/5 hover:border-red-500/20 hover:text-red-400 transition-all group"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">

        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-neutral-950 border-b border-neutral-800 px-6 py-3 flex items-center justify-between">

          <div className="flex items-center gap-4">
            {/* Mobile hamburger */}
            <button className="lg:hidden text-neutral-500 hover:text-white transition-colors" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-neutral-600">
              <span>Admin</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white font-medium capitalize">{activeTab}</span>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-600">
            <Calendar className="w-3.5 h-3.5 text-yellow-500" />
            {new Date().toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {renderContent()}
        </main>

      </div>
    </div>
  );
}