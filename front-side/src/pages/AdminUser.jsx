import { useEffect, useState } from "react";
import { Trash2, Search, Users, ShieldCheck, ShieldOff, ChevronDown } from "lucide-react";

export default function AdminUsers() {
  const [users,   setUsers]   = useState([]);
  const [search,  setSearch]  = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:5000/api/auth/users");
      const data = await res.json();
      setUsers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const deleteUser = async (id) => {
    setDeleting(id);
    try {
      await fetch(`http://localhost:5000/api/auth/user/${id}`, { method: "DELETE" });
      await fetchUsers();
    } finally { setDeleting(null); }
  };

  const toggleStatus = async (id) => {
    await fetch(`http://localhost:5000/api/auth/user/status/${id}`, { method: "PUT" });
    fetchUsers();
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount   = users.filter(u => u.status === "active").length;
  const inactiveCount = users.length - activeCount;

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Management</p>
        <h1 className="text-3xl font-bold text-white tracking-tight">Users</h1>
        <p className="text-sm text-neutral-500 mt-1 font-light">Manage user accounts, status, and access</p>
      </div>

      {/* ── Summary pills ── */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
          <Users className="w-3.5 h-3.5 text-yellow-400" />
          <span><span className="text-white font-semibold">{users.length}</span> total</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span><span className="text-white font-semibold">{activeCount}</span> active</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs text-neutral-400">
          <ShieldOff className="w-3.5 h-3.5 text-red-400" />
          <span><span className="text-white font-semibold">{inactiveCount}</span> inactive</span>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="relative w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
        <input
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-neutral-900 border border-neutral-800 rounded text-sm text-white placeholder-neutral-600 pl-9 pr-4 py-2.5 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/15 transition-all"
        />
      </div>

      {/* ── Table card ── */}
      <div className="bg-neutral-900 border border-neutral-800 rounded overflow-hidden">

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3">
            {[0, 1, 2].map(i => (
              <span key={i} className="w-2 h-2 rounded-full bg-yellow-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-neutral-600">
            <Users className="w-8 h-8" />
            <p className="text-sm">No users found</p>
          </div>
        )}

        {/* Table */}
        {!loading && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-800">
                  {["Name", "Email", "Role", "Status", "Actions"].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold tracking-[0.15em] uppercase text-neutral-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-800">
                {filtered.map(user => (
                  <tr key={user._id}
                    className="group hover:bg-neutral-800/40 transition-colors duration-150">

                    {/* Name */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-yellow-400">
                            {user.name?.charAt(0).toUpperCase() || "?"}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-white">{user.name}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-neutral-400 font-light">{user.email}</span>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center text-[11px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded border ${
                        user.role === "admin"
                          ? "border-yellow-500/30 bg-yellow-500/5 text-yellow-400"
                          : "border-neutral-700 bg-neutral-800 text-neutral-500"
                      }`}>
                        {user.role || "user"}
                      </span>
                    </td>

                    {/* Status toggle */}
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleStatus(user._id)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded border cursor-pointer transition-all duration-150 ${
                          user.status === "active"
                            ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10"
                            : "border-red-500/30 bg-red-500/5 text-red-400 hover:bg-red-500/10"
                        }`}
                        title="Click to toggle status"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === "active" ? "bg-emerald-500" : "bg-red-500"}`} />
                        {user.status || "inactive"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => deleteUser(user._id)}
                        disabled={deleting === user._id}
                        className="p-2 rounded border border-transparent text-neutral-600 hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Delete user"
                      >
                        {deleting === user._id
                          ? <span className="w-4 h-4 border border-red-400 border-t-transparent rounded-full animate-spin block" />
                          : <Trash2 className="w-4 h-4" />
                        }
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {/* Footer count */}
            <div className="px-5 py-3 border-t border-neutral-800 flex items-center justify-between">
              <p className="text-xs text-neutral-600">
                Showing <span className="text-neutral-400">{filtered.length}</span> of <span className="text-neutral-400">{users.length}</span> users
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}