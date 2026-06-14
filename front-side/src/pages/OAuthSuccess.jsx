import React, { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";

const OAuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const email = searchParams.get("email");
    const id = searchParams.get("id");
    const profileCompleted = searchParams.get("profileCompleted") === "true";

    if (!token) {
      // No token found, redirect to login
      navigate("/", { replace: true });
      return;
    }

    // Save token to localStorage
    localStorage.setItem("token", token);

    // Save user data from URL parameters (provided by backend)
    const userInfo = {
      id: id || "",
      name: name || "User",
      email: email || "",
      role: "user",
      profileCompleted: profileCompleted
    };

    localStorage.setItem("user", JSON.stringify(userInfo));
    localStorage.setItem("profileCompleted", String(profileCompleted));

    // ========== ROUTING BASED ON PROFILE COMPLETION ==========
    if (profileCompleted) {
      // User completed profile → Go to prediction/scanning page
      navigate("/predict", { replace: true });
    } else {
      // User hasn't completed profile → Go to health profile setup
      navigate("/health-profile", { replace: true });
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spinner {
          animation: spin 1s linear infinite;
        }
      `}</style>

      <div className="flex flex-col items-center justify-center gap-4">
        <Loader className="w-12 h-12 text-yellow-400 spinner" />
        <p className="text-white text-lg font-medium">Logging you in...</p>
        <p className="text-slate-400 text-sm">Redirecting to your dashboard</p>
      </div>
    </div>
  );
};

export default OAuthSuccess;
