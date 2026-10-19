"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ZoriaLogo from "@/components/ZoriaLogo";
import { supabase } from "@/lib/supabase";

type SupabaseUser = {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  app_metadata: { provider?: string; providers?: string[] };
  user_metadata: { full_name?: string; avatar_url?: string; name?: string };
};

const ADMIN_EMAIL = "patrickwalshak1@gmail.com";

function StatCard({ label, value, sub, color, icon }: { label: string; value: string | number; sub?: string; color: string; icon: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: "16px",
        padding: "1.25rem 1.5rem",
        display: "flex", flexDirection: "column", gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", fontFamily: "var(--font-body)", fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: "1.1rem" }}>{icon}</span>
      </div>
      <span style={{ color: "#fff", fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.03em", fontFamily: "var(--font-display)", lineHeight: 1 }}>
        {value}
      </span>
      {sub && <span style={{ color, fontSize: "0.78rem", fontFamily: "var(--font-body)", fontWeight: 500 }}>{sub}</span>}
    </motion.div>
  );
}

function MiniChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  const labels = Array.from({ length: data.length }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (data.length - 1 - i));
    return d.toLocaleDateString("en", { weekday: "short" });
  });

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: 64 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(v / max) * 100}%` }}
              transition={{ delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width: "100%",
                background: v === 0 ? "rgba(255,255,255,0.06)" : color,
                borderRadius: "4px 4px 2px 2px",
                minHeight: v === 0 ? 4 : 6,
              }}
            />
          </div>
          <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.6rem", fontFamily: "var(--font-body)" }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [users, setUsers] = useState<SupabaseUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
  const init = async () => {
    // Wait for Supabase to restore the session from storage
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
      return;
    }

    setAdminUser(session.user);

    const res = await fetch("/api/admin/users", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });

    if (!res.ok) {
      setError("Failed to load users.");
      setLoading(false);
      return;
    }

    const data = await res.json();
    setUsers(data.users || []);
    setNow(new Date());
    setLoading(false);
  };

  init();
}, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

const [now, setNow] = useState<Date | null>(null);
  if (!now) return null;

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart); weekStart.setDate(weekStart.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  if (!now) return null;
  const newToday = users.filter(u => new Date(u.created_at) >= todayStart).length;
  const newThisWeek = users.filter(u => new Date(u.created_at) >= weekStart).length;
  const newThisMonth = users.filter(u => new Date(u.created_at) >= monthStart).length;
  const confirmedUsers = users.filter(u => u.email_confirmed_at).length;
  const googleUsers = users.filter(u => u.app_metadata?.provider === "google").length;
  const emailUsers = users.filter(u => u.app_metadata?.provider === "email").length;

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(todayStart);
    day.setDate(day.getDate() - (6 - i));
    const next = new Date(day); next.setDate(next.getDate() + 1);
    return users.filter(u => {
      const d = new Date(u.created_at);
      return d >= day && d < next;
    }).length;
  });

  const filtered = users
    .filter(u => {
      const name = u.user_metadata?.full_name || u.user_metadata?.name || "";
      const q = search.toLowerCase();
      return u.email?.toLowerCase().includes(q) || name.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === "oldest") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      const na = a.user_metadata?.full_name || a.email || "";
      const nb = b.user_metadata?.full_name || b.email || "";
      return na.localeCompare(nb);
    });

  const getInitials = (u: SupabaseUser) => {
    const name = u.user_metadata?.full_name || u.user_metadata?.name || u.email || "?";
    return name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const timeAgo = (iso: string | null) => {
    if (!iso) return "Never";
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const providerLabel = (u: SupabaseUser) => {
    const p = u.app_metadata?.provider || "email";
    if (p === "google") return { label: "Google", color: "#4285F4", bg: "rgba(66,133,244,0.1)" };
    return { label: "Email", color: "#2dd4bf", bg: "rgba(45,212,191,0.1)" };
  };

  if (checking || loading) return (
    <div style={{ minHeight: "100vh", background: "#1E2025", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{ width: 32, height: 32, border: "3px solid rgba(255,255,255,0.1)", borderTopColor: "#60a5fa", borderRadius: "50%" }} />
        <p style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-body)", fontSize: "0.85rem" }}>Loading admin dashboard…</p>
      </div>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: "100vh", background: "#1E2025", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#f87171", fontFamily: "var(--font-body)" }}>{error}</p>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#1E2025", fontFamily: "var(--font-body)" }}>
      <header style={{
        height: 60, background: "#16181d",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 2rem", position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
            <ZoriaLogo size={26} />
            <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#fff", fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>ZoriaAI</span>
          </Link>
          <div style={{ height: 20, width: 1, background: "rgba(255,255,255,0.1)" }} />
          <span style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
            color: "#f87171", fontSize: "0.72rem", fontWeight: 700,
            padding: "0.2rem 0.6rem", borderRadius: "100px", letterSpacing: "0.05em",
          }}>ADMIN</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/dashboard" style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.82rem", textDecoration: "none", fontFamily: "var(--font-body)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
          >← Back to app</Link>
          <button onClick={handleSignOut}
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", padding: "0.4rem 0.9rem", borderRadius: "8px", cursor: "pointer", fontFamily: "var(--font-body)" }}
          >Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 800, fontFamily: "var(--font-display)", letterSpacing: "-0.03em", margin: "0 0 0.25rem" }}>Admin Dashboard</h1>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.85rem", margin: 0 }}>Overview of ZoriaAI users and platform metrics</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
          <StatCard label="Total Users" value={users.length} sub={`+${newThisMonth} this month`} color="#2dd4bf" icon="👥" />
          <StatCard label="New Today" value={newToday} sub={`${newThisWeek} this week`} color="#60a5fa" icon="🆕" />
          <StatCard label="Confirmed Emails" value={confirmedUsers} sub={`${users.length - confirmedUsers} pending`} color="#a78bfa" icon="✅" />
          <StatCard label="Revenue" value="$0" sub="Stripe not connected yet" color="rgba(255,255,255,0.3)" icon="💰" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1rem", marginBottom: "1.5rem" }}>
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
              <div>
                <h3 style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 700, margin: "0 0 0.2rem", fontFamily: "var(--font-display)" }}>User signups</h3>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", margin: 0 }}>Last 7 days</p>
              </div>
              <span style={{ color: "#60a5fa", fontSize: "0.85rem", fontWeight: 700 }}>{last7.reduce((a, b) => a + b, 0)} total</span>
            </div>
            <MiniChart data={last7} color="rgba(96,165,250,0.7)" />
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", padding: "1.5rem" }}>
            <h3 style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 700, margin: "0 0 1.25rem", fontFamily: "var(--font-display)" }}>Auth providers</h3>
            {[
              { label: "Google", count: googleUsers, color: "#4285F4", icon: "G" },
              { label: "Email", count: emailUsers, color: "#2dd4bf", icon: "✉" },
            ].map(({ label, count, color, icon }) => (
              <div key={label} style={{ marginBottom: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                  <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <span style={{ width: 18, height: 18, borderRadius: "50%", background: `${color}20`, border: `1px solid ${color}40`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", color }}>{icon}</span>
                    {label}
                  </span>
                  <span style={{ color: "#fff", fontSize: "0.8rem", fontWeight: 600 }}>{count}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: users.length > 0 ? `${(count / users.length) * 100}%` : "0%" }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{ height: "100%", background: color, borderRadius: 3 }}
                  />
                </div>
              </div>
            ))}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: "1rem", paddingTop: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem" }}>Email verified</span>
                <span style={{ color: "#fff", fontSize: "0.75rem", fontWeight: 600 }}>{confirmedUsers} / {users.length}</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", overflow: "hidden" }}>
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 700, margin: "0 0 0.15rem", fontFamily: "var(--font-display)" }}>All users</h3>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", margin: 0 }}>{filtered.length} of {users.length} users</p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <div style={{ position: "relative" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input type="text" placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "0.5rem 0.75rem 0.5rem 2rem", color: "#fff", fontSize: "0.82rem", fontFamily: "var(--font-body)", outline: "none", width: 200 }}
                />
              </div>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "0.5rem 0.75rem", color: "rgba(255,255,255,0.7)", fontSize: "0.82rem", fontFamily: "var(--font-body)", outline: "none", cursor: "pointer" }}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 100px 120px 130px", padding: "0.6rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.02)" }}>
            {["User", "Email", "Provider", "Joined", "Last active"].map((h) => (
              <span key={h} style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</span>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: "0.85rem" }}>
              {search ? "No users match your search" : "No users yet"}
            </div>
          ) : (
            <div style={{ maxHeight: 520, overflowY: "auto" }}>
              {filtered.map((u, i) => {
                const prov = providerLabel(u);
                const name = u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split("@")[0] || "—";
                const avatar = u.user_metadata?.avatar_url;
                const initials = getInitials(u);
                return (
                  <motion.div key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    style={{ display: "grid", gridTemplateColumns: "2fr 2fr 100px 120px 130px", padding: "0.9rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.04)", alignItems: "center" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg,#a78bfa,#2dd4bf)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, color: "#0a0f1e", overflow: "hidden" }}>
                        {avatar ? <img src={avatar} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" /> : initials}
                      </div>
                      <div style={{ overflow: "hidden" }}>
                        <p style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</p>
                        {!u.email_confirmed_at && <span style={{ color: "#f59e0b", fontSize: "0.68rem" }}>Unverified</span>}
                      </div>
                    </div>
                    <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.82rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: "0.5rem" }}>{u.email}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", padding: "0.2rem 0.6rem", borderRadius: "100px", background: prov.bg, color: prov.color, fontSize: "0.72rem", fontWeight: 600, width: "fit-content" }}>{prov.label}</span>
                    <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>{formatDate(u.created_at)}</span>
                    <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>{timeAgo(u.last_sign_in_at)}</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        <p style={{ color: "rgba(255,255,255,0.1)", fontSize: "0.72rem", textAlign: "center", marginTop: "1.5rem" }}>
          ZoriaAI Admin · Only visible to {ADMIN_EMAIL}
        </p>
      </main>
    </div>
  );
}