import React, { useState, useEffect } from "react";
import {
  Eye, EyeOff, Mail, Lock, User,
  Chrome, ArrowRight, ShieldCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');

  .auth-root {
    min-height: 100vh;
    background-color: #0a0a0a;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  /* Subtle grid texture */
  .auth-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
    z-index: 0;
  }

  /* Accent corner glow */
  .auth-root::after {
    content: '';
    position: fixed;
    top: -120px;
    right: -120px;
    width: 360px;
    height: 360px;
    background: radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  .auth-card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 440px;
    background: #111111;
    border: 1px solid #222222;
    border-radius: 4px;
    padding: 48px 44px;
    box-shadow:
      0 0 0 1px rgba(212,175,55,0.06),
      0 32px 64px rgba(0,0,0,0.6),
      0 8px 16px rgba(0,0,0,0.4);
    animation: cardIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes cardIn {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Gold accent top bar */
  .auth-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: #D4AF37;
    border-radius: 4px 4px 0 0;
  }

  .auth-logo-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 36px;
  }

  .auth-logo-icon {
    width: 40px;
    height: 40px;
    background: #D4AF37;
    border-radius: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .auth-logo-icon svg {
    color: #0a0a0a;
    width: 20px;
    height: 20px;
  }

  .auth-logo-text {
    font-family: 'Playfair Display', serif;
    font-size: 1.1rem;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 0.02em;
  }

  .auth-logo-sub {
    font-size: 0.65rem;
    font-weight: 300;
    color: #555;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    margin-top: 1px;
  }

  .auth-heading {
    font-family: 'Playfair Display', serif;
    font-size: 2rem;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.1;
    margin-bottom: 6px;
    letter-spacing: -0.01em;
  }

  .auth-subheading {
    font-size: 0.82rem;
    color: #555;
    font-weight: 300;
    letter-spacing: 0.01em;
    margin-bottom: 32px;
  }

  /* Divider */
  .auth-divider {
    height: 1px;
    background: #1e1e1e;
    margin-bottom: 32px;
  }

  .auth-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .auth-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .auth-label {
    font-size: 0.7rem;
    font-weight: 500;
    color: #666;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .auth-input-wrap {
    position: relative;
  }

  .auth-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #444;
    width: 15px;
    height: 15px;
    pointer-events: none;
  }

  .auth-input {
    width: 100%;
    padding: 13px 14px 13px 42px;
    background: #0d0d0d;
    border: 1px solid #222;
    border-radius: 3px;
    color: #ffffff;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.88rem;
    font-weight: 400;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    box-sizing: border-box;
  }

  .auth-input:focus {
    border-color: #D4AF37;
    box-shadow: 0 0 0 3px rgba(212,175,55,0.08);
  }

  .auth-input::placeholder {
    color: #333;
  }

  .auth-input-no-icon {
    padding-left: 14px;
  }

  .auth-eye-btn {
    position: absolute;
    right: 13px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #444;
    padding: 2px;
    display: flex;
    transition: color 0.2s;
  }

  .auth-eye-btn:hover {
    color: #888;
  }

  .auth-eye-btn svg {
    width: 15px;
    height: 15px;
  }

  .auth-submit-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 14px;
    background: #D4AF37;
    border: none;
    border-radius: 3px;
    color: #0a0a0a;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
    margin-top: 4px;
  }

  .auth-submit-btn:hover {
    background: #c9a42e;
    box-shadow: 0 4px 20px rgba(212,175,55,0.2);
    transform: translateY(-1px);
  }

  .auth-submit-btn:active {
    transform: translateY(0);
  }

  .auth-submit-btn svg {
    width: 15px;
    height: 15px;
  }

  /* Social */
  .auth-separator {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 24px 0;
  }

  .auth-sep-line {
    flex: 1;
    height: 1px;
    background: #1e1e1e;
  }

  .auth-sep-text {
    font-size: 0.7rem;
    color: #444;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .auth-social-grid {
    display: flex;
    justify-content: center;
    gap: 10px;
  }

  .auth-social-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 11px;
    background: #0d0d0d;
    border: 1px solid #222;
    border-radius: 3px;
    color: #888;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.78rem;
    font-weight: 400;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s, background 0.2s;
  }

  .auth-social-btn:hover {
    border-color: #333;
    color: #ccc;
    background: #141414;
  }

  .auth-social-btn svg {
    width: 14px;
    height: 14px;
  }

  /* Switch */
  .auth-switch {
    text-align: center;
    font-size: 0.78rem;
    color: #444;
    margin-top: 24px;
  }

  .auth-switch-btn {
    background: none;
    border: none;
    color: #D4AF37;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.78rem;
    font-weight: 500;
    cursor: pointer;
    margin-left: 6px;
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 3px;
    transition: color 0.2s;
  }

  .auth-switch-btn:hover {
    color: #c9a42e;
  }

  /* Mode transition */
  .auth-fields-enter {
    animation: fieldsIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes fieldsIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Badge */
  .auth-security-badge {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-top: 22px;
    padding: 10px 12px;
    background: #0d0d0d;
    border: 1px solid #1a1a1a;
    border-radius: 3px;
  }

  .auth-security-badge svg {
    color: #D4AF37;
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }

  .auth-security-text {
    font-size: 0.68rem;
    color: #444;
    letter-spacing: 0.03em;
    line-height: 1.4;
  }
`;

const AuthForm = () => {
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "", email: "", password: "", confirmPassword: ""
  });

  const handleInputChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!isRegisterMode && formData.email === "admin@safeeats.com" && formData.password === "admin123") {
      localStorage.setItem("token", "admin-token");
      localStorage.setItem("user", JSON.stringify({ name: "Admin", email: "admin@safeeats.com", role: "admin" }));
      navigate("/admin/dashboard");
      return;
    }

    if (isRegisterMode && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const endpoint = isRegisterMode ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegisterMode
      ? { name: formData.fullName, email: formData.email, password: formData.password, allergies: [], dietRestrictions: [] }
      : { email: formData.email, password: formData.password };

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) { alert(data.msg || "Authentication failed"); return; }

      // ========== SAVE USER DATA TO LOCALSTORAGE ==========
      const userData = {
        name: data.user?.name || formData.fullName || "User",
        email: data.user?.email || formData.email,
        id: data.user?.id,
        role: data.user?.role || "user",
        profileCompleted: data.user?.profileCompleted || false
      };
      localStorage.setItem("user", JSON.stringify(userData));
      if (data.token) localStorage.setItem("token", data.token);
      
      // Store profileCompleted separately for easy access by ProtectedRoute
      localStorage.setItem("profileCompleted", String(data.user?.profileCompleted || false));

      // ========== ROUTING LOGIC ==========
      if (data.user?.role === "admin") {
        // Admin users go to dashboard
        navigate("/admin/dashboard");
      } else if (isRegisterMode) {
        // New users ALWAYS go to health profile first
        navigate("/health-profile");
      } else {
        // Existing users: Check profileCompleted from API response
        if (data.user?.profileCompleted) {
          // User completed profile → Go to prediction/scanning page
          navigate("/predict");
        } else {
          // User hasn't completed profile → Go to health profile setup
          navigate("/health-profile");
        }
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const handleSocialAuth = provider => {
    window.location.href = `http://localhost:5000/api/auth/${provider}`;
  };

  const switchMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setFormData({ fullName: "", email: "", password: "", confirmPassword: "" });
  };

  return (
    <>
      <style>{styles}</style>

      <div className="auth-root">
        <div className="auth-card">

          {/* Main Title */}
          <h1 className="text-center text-3xl md:text-4xl font-bold leading-snug mb-8 max-w-lg mx-auto">
            <span className="text-white">
              Real-Time <span className="whitespace-nowrap">Food Allergy</span>
            </span>
            <br />
            <span className="text-yellow-400">Recommendation</span>
          </h1>

          {/* Heading */}
          <h2 className="auth-heading">
            {isRegisterMode ? "Create account" : "Sign in"}
          </h2>
          <p className="auth-subheading">
            {isRegisterMode
              ? "Begin your personalized nutrition journey"
              : "Access your health dashboard"}
          </p>

          <div className="auth-divider" />

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form" key={isRegisterMode ? "reg" : "log"}>

            {isRegisterMode && (
              <div className="auth-field auth-fields-enter">
                <label className="auth-label">Full Name</label>
                <div className="auth-input-wrap">
                  <User className="auth-input-icon" />
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                    className="auth-input"
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-wrap">
                <Mail className="auth-input-icon" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="you@example.com"
                  required
                  className="auth-input"
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <div className="auth-input-wrap">
                <Lock className="auth-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  required
                  className="auth-input"
                  style={{ paddingRight: "42px" }}
                />
                <button type="button" className="auth-eye-btn" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div className="auth-field auth-fields-enter">
                <label className="auth-label">Confirm Password</label>
                <div className="auth-input-wrap">
                  <Lock className="auth-input-icon" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    required
                    className="auth-input"
                    style={{ paddingRight: "42px" }}
                  />
                  <button type="button" className="auth-eye-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="auth-submit-btn">
              {isRegisterMode ? "Create Account" : "Sign In"}
              <ArrowRight />
            </button>
          </form>

          {/* Social Login */}
          <div className="auth-separator">
            <div className="auth-sep-line" />
            <span className="auth-sep-text">or continue with</span>
            <div className="auth-sep-line" />
          </div>

          <div className="auth-social-grid">
            <button className="auth-social-btn" onClick={() => handleSocialAuth("google")}>
              <Chrome /> Google
            </button>
          </div>

          {/* Switch Mode */}
          <p className="auth-switch">
            {isRegisterMode ? "Already have an account?" : "Don't have an account?"}
            <button className="auth-switch-btn" onClick={switchMode}>
              {isRegisterMode ? "Sign in" : "Register"}
            </button>
          </p>

        </div>
      </div>
    </>
  );
};

export default AuthForm;