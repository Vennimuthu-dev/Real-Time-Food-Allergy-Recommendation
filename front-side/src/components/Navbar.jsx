import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";

export default function Navbar() {
  const location = useLocation();
  const navigate  = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const links = [
    { to: "/predict",   label: "Food Prediction" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-neutral-950 border-b border-neutral-800 px-8 flex items-center justify-between h-16">

      {/* ── Brand ── */}
      <Link to="/predict" className="flex items-center gap-3 no-underline">
        <div className="w-8 h-8 bg-yellow-500 rounded flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4 text-neutral-950" />
        </div>
        <span className="text-white font-bold text-lg tracking-wide select-none">
          SafeEats
        </span>
      </Link>

      {/* ── Nav links + logout ── */}
      <div className="flex items-center gap-1">

        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={[
              "relative px-3 py-1.5 text-xs font-medium tracking-widest uppercase rounded transition-colors duration-150 no-underline",
              isActive(link.to)
                ? "text-yellow-400"
                : "text-neutral-500 hover:text-neutral-200",
            ].join(" ")}
          >
            {link.label}
            {/* active underline */}
            {isActive(link.to) && (
              <span className="absolute bottom-0 left-3 right-3 h-px bg-yellow-400" />
            )}
          </Link>
        ))}

        {/* vertical divider */}
        <div className="w-px h-5 bg-neutral-800 mx-2" />

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-widest uppercase rounded border border-neutral-800 text-neutral-500 bg-transparent cursor-pointer transition-all duration-150 hover:border-red-500 hover:text-red-400 hover:bg-red-500/5"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>

      </div>
    </nav>
  );
}