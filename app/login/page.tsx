"use client";
import ZoriaLogo from "@/components/ZoriaLogo";
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  const inputStyle = (field: string): React.CSSProperties => ({
    width: "100%",
    padding: "0.875rem 1rem",
    borderRadius: "10px",
    border: `1px solid ${focusedField === field ? "rgba(96,165,250,0.5)" : "rgba(255,255,255,0.08)"}`,
    background: focusedField === field ? "rgba(96,165,250,0.04)" : "rgba(255,255,255,0.03)",
    color: "#fff",
    fontSize: "0.95rem",
    fontFamily: "var(--font-body)",
    outline: "none",
    transition: "border-color 0.2s, background 0.2s",
    boxSizing: "border-box",
    boxShadow: focusedField === field ? "0 0 0 3px rgba(96,165,250,0.08)" : "none",
  });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#1E2025",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1.5rem",
      position: "relative",
      overflowX: "hidden",
    }}>

      <div style={{
        position: "fixed", top: "30%", left: "50%", transform: "translate(-50%,-50%)",
        width: "600px", height: "600px", borderRadius: "50%",
        background: "radial-gradient(circle,rgba(96,165,250,0.06) 0%,rgba(167,139,250,0.04) 40%,transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        style={{ width: "100%", maxWidth: "420px", position: "relative", zIndex: 1 }}
      >

        <motion.div variants={fadeUp} style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2.5rem", gap: "10px" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
            <ZoriaLogo size={38} />
            <span style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: "-0.03em", color: "#fff", fontFamily: "var(--font-display)" }}>
              ZoriaAI
            </span>
          </Link>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.85rem", fontFamily: "var(--font-body)", marginTop: "0.25rem" }}>
            Welcome back
          </p>
        </motion.div>

        <motion.div variants={fadeUp} style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "20px",
          padding: "2.25rem",
          backdropFilter: "blur(12px)",
        }}>

          {/* Error message */}
          {error && (
            <div style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.25)",
              borderRadius: "10px",
              padding: "0.75rem 1rem",
              marginBottom: "1.25rem",
              color: "#fca5a5",
              fontSize: "0.85rem",
              fontFamily: "var(--font-body)",
            }}>
              {error}
            </div>
          )}

          {/* Google button */}
          <motion.button
            onClick={handleGoogle}
            disabled={googleLoading}
            whileHover={{ background: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.18)" }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: "100%", padding: "0.875rem", borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.04)",
              color: "#fff", fontSize: "0.9rem", fontWeight: 600,
              fontFamily: "var(--font-body)", cursor: googleLoading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.6rem",
              transition: "background 0.2s, border-color 0.2s",
              marginBottom: "1.5rem",
            }}
          >
            {googleLoading ? (
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "#fff", borderRadius: "50%" }}
              />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
                <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
                <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
                <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
              </svg>
            )}
            {googleLoading ? "Redirecting…" : "Continue with Google"}
          </motion.button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
            <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.78rem", fontFamily: "var(--font-body)" }}>or continue with email</span>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", fontFamily: "var(--font-body)", fontWeight: 500 }}>Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                required
                autoComplete="email"
                style={inputStyle("email")}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", fontFamily: "var(--font-body)", fontWeight: 500 }}>Password</label>
                <Link href="/forgot-password"
                  style={{ color: "#60a5fa", fontSize: "0.78rem", fontFamily: "var(--font-body)", textDecoration: "none" }}
                  onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
                  onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                required
                autoComplete="current-password"
                style={inputStyle("password")}
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(96,165,250,0.35)" }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: "100%", padding: "0.9rem",
                borderRadius: "10px", border: "none",
                background: loading
                  ? "rgba(96,165,250,0.4)"
                  : "linear-gradient(135deg,#60a5fa 0%,#a78bfa 100%)",
                color: "#0a0f1e", fontWeight: 700,
                fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "var(--font-display)",
                marginTop: "0.5rem",
                transition: "background 0.2s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    style={{ display: "inline-block", width: 16, height: 16, border: "2px solid #0a0f1e40", borderTopColor: "#0a0f1e", borderRadius: "50%" }}
                  />
                  Signing in…
                </>
              ) : "Sign in →"}
            </motion.button>
          </form>
        </motion.div>

        <motion.p variants={fadeUp} style={{ textAlign: "center", marginTop: "1.5rem", color: "rgba(255,255,255,0.3)", fontSize: "0.875rem", fontFamily: "var(--font-body)" }}>
          Don&apos;t have an account?{" "}
          <Link href="/signup"
            style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
          >
            Create one free
          </Link>
        </motion.p>

      </motion.div>
    </div>
  );
}