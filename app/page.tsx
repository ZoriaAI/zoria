"use client";
import ZoriaLogo from "@/components/ZoriaLogo";
import dynamic from "next/dynamic";
import { useRef, useState, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  AnimatePresence,
} from "framer-motion";

const HeroCanvas = dynamic(() => import("@/components/HeroCanvas"), {
  ssr: false,
  loading: () => null,
});

/* ── Motion variants ──────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 48 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const fadeLeft = {
  hidden: { opacity: 0, x: -60 },
  show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};
const fadeRight = {
  hidden: { opacity: 0, x: 60 },
  show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

/* ── Cycling word ──────────────────────────────── */
const WORDS = [
  { text: "Build.", color: "#60a5fa" },
  { text: "Create.", color: "#2dd4bf" },
  { text: "Ship.", color: "#a78bfa" },
];

function CyclingWord() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={idx}
        initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ color: WORDS[idx].color, display: "inline-block" }}
      >
        {WORDS[idx].text}
      </motion.span>
    </AnimatePresence>
  );
}

/* ── Animated counter ─────────────────────────── */
function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const dur = 2000, step = 16, total = dur / step;
          let cur = 0;
          const id = setInterval(() => {
            cur++;
            el.textContent = String(Math.round((to * cur) / total));
            if (cur >= total) { el.textContent = String(to); clearInterval(id); }
          }, step);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);
  return <span><span ref={ref}>0</span>{suffix}</span>;
}

/* ── Magnetic button ──────────────────────────── */
function MagButton({ children, href, variant = "primary" }: {
  children: React.ReactNode; href: string; variant?: "primary" | "ghost";
}) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 30 });
  const sy = useSpring(y, { stiffness: 300, damping: 30 });

  const base: React.CSSProperties = {
    padding: "0.875rem 2rem", borderRadius: "12px",
    fontFamily: "var(--font-display)", fontWeight: 700,
    fontSize: "1rem", textDecoration: "none",
    display: "inline-block", cursor: "pointer",
  };
  const styles: React.CSSProperties = variant === "primary"
    ? { ...base, background: "linear-gradient(135deg,#60a5fa 0%,#a78bfa 100%)", color: "#0a0f1e", boxShadow: "0 0 30px rgba(96,165,250,0.35)" }
    : { ...base, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", backdropFilter: "blur(8px)" };

  return (
    <motion.a
      href={href}
      style={{ x: sx, y: sy, ...styles }}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left - r.width / 2); y.set(e.clientY - r.top - r.height / 2); }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.a>
  );
}

/* ── Testimonial data ─────────────────────────── */
const TESTIMONIALS = [
  { name: "walshak X22", role: "Builder & Creator", text: "I built ZoriaAI because I was tired of switching between tools. One workspace for debugging my code and creating my content — that's the vision.", avatar: "WX", color: "#a78bfa" },
  { name: "You?", role: "Early Adopter", text: "ZoriaAI is just getting started. Be one of the first builders to try it and shape what it becomes.", avatar: "?", color: "#2dd4bf" },
  { name: "Chukwuemeka Eze", role: "Indie Hacker", text: "I've been vibe-coding for 6 months. ZoriaAI Build is the first tool that actually makes me understand my own codebase.", avatar: "CE", color: "#60a5fa" },
  { name: "Blessing Adeyemi", role: "Digital Creator", text: "I used to spend 3 hours repurposing content. Now it's 15 minutes. ZoriaAI Create changed my whole workflow.", avatar: "BA", color: "#f472b6" },
];

/* ── Main page ────────────────────────────────── */
export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const [userCount, setUserCount] = useState<number>(0);

  useEffect(() => {
    // Fetch real user count from public API
    fetch("/api/user-count")
      .then(r => r.json())
      .then(d => { if (d.count) setUserCount(d.count); })
      .catch(() => {});
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], ["0%", "20%"]);
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div style={{ background: "#1E2025", minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── NAV ─────────────────────────────────── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
          padding: "1.1rem 2.5rem",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          transition: "background 0.4s, border-color 0.4s",
          background: scrolled ? "rgba(30,32,37,0.92)" : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ZoriaLogo size={34} />
          <span style={{ fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.03em" }}>
            ZoriaAI
          </span>
        </div>

        {/* Desktop links */}
        <div style={{ display: "flex", gap: "2.5rem", alignItems: "center" }} className="nav-links-desktop">
          {["Build", "Create", "Pricing"].map((label) => (
            <motion.a key={label} href={`#${label.toLowerCase()}`}
              whileHover={{ color: "#fff" }}
              style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.875rem", fontWeight: 500, textDecoration: "none", fontFamily: "var(--font-body)" }}
            >
              {label}
            </motion.a>
          ))}
          <motion.a href="#pricing"
            whileHover={{ scale: 1.04, boxShadow: "0 0 24px rgba(96,165,250,0.5)" }}
            whileTap={{ scale: 0.97 }}
            style={{ padding: "0.5rem 1.25rem", borderRadius: "8px", background: "linear-gradient(135deg,#60a5fa,#a78bfa)", color: "#0a0f1e", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none", fontFamily: "var(--font-display)" }}
          >
            Upgrade Plan
          </motion.a>
        </div>

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="nav-hamburger"
          aria-label="Menu"
          style={{ display: "none", flexDirection: "column", gap: "5px", cursor: "pointer", background: "none", border: "none", padding: "4px" }}
        >
          <span style={{ display: "block", width: 22, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 2, transition: "all 0.3s", transform: menuOpen ? "rotate(45deg) translateY(7px)" : "none" }} />
          <span style={{ display: "block", width: 22, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 2, transition: "all 0.3s", opacity: menuOpen ? 0 : 1 }} />
          <span style={{ display: "block", width: 22, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 2, transition: "all 0.3s", transform: menuOpen ? "rotate(-45deg) translateY(-7px)" : "none" }} />
        </button>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: "fixed", top: 64, left: 0, right: 0, zIndex: 199,
              background: "rgba(30,32,37,0.98)", backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              padding: "1.5rem 2rem", display: "flex", flexDirection: "column", gap: "1.25rem",
            }}
          >
            {["Build", "Create", "Pricing"].map((label) => (
              <a key={label} href={`#${label.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
                style={{ color: "rgba(255,255,255,0.7)", fontSize: "1rem", textDecoration: "none", fontWeight: 500, padding: "0.5rem 0", borderBottom: "1px solid rgba(255,255,255,0.06)", fontFamily: "var(--font-body)" }}
              >
                {label}
              </a>
            ))}
            <a href="/signup" onClick={() => setMenuOpen(false)}
              style={{ padding: "0.75rem 1.25rem", borderRadius: "10px", background: "linear-gradient(135deg,#60a5fa,#a78bfa)", color: "#0a0f1e", fontWeight: 700, textAlign: "center", textDecoration: "none", fontFamily: "var(--font-display)" }}
            >
              Get Started →
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── HERO ────────────────────────────────── */}
      <section style={{ position: "relative", height: "100vh", overflow: "hidden" }}>

        {/* 3D canvas */}
        <motion.div style={{ position: "absolute", inset: 0, y: heroY, zIndex: 1 }}>
          <HeroCanvas />
        </motion.div>

        {/* Vignette */}
        <div style={{ position: "absolute", inset: 0, zIndex: 2, background: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, #1E2025 100%)", pointerEvents: "none" }} />

        {/* Hero text */}
        <motion.div
          style={{
            position: "absolute", inset: 0, zIndex: 10,
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", textAlign: "center", padding: "0 1.5rem",
            opacity: heroOpacity,
          }}
        >
          <motion.div variants={stagger} initial="hidden" animate="show"
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <motion.span
                animate={{ boxShadow: ["0 0 12px #60a5fa40", "0 0 24px #a78bfa40", "0 0 12px #60a5fa40"] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 1.1rem", borderRadius: "999px", border: "1px solid rgba(96,165,250,0.35)", background: "rgba(96,165,250,0.08)", fontSize: "0.8rem", color: "#93c5fd", fontFamily: "var(--font-body)" }}
              >
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", display: "inline-block" }} />
                Now live — start free, no credit card
              </motion.span>
            </motion.div>

            {/* Headline */}
            <motion.h1 variants={fadeUp} className="font-display"
              style={{ fontSize: "clamp(3rem, 9vw, 7.5rem)", fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.04em", maxWidth: "1000px" }}
            >
              <span style={{ background: "linear-gradient(135deg,#fff 0%,rgba(255,255,255,0.6) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                One workspace.<br />
              </span>
              <CyclingWord />
            </motion.h1>

            {/* Subtitle */}
            <motion.p variants={fadeUp}
              style={{ fontSize: "clamp(0.95rem, 2.5vw, 1.2rem)", color: "rgba(255,255,255,0.45)", maxWidth: "520px", lineHeight: 1.7, fontFamily: "var(--font-body)" }}
            >
              ZoriaAI gives developers and creators one place to debug AI-generated code, produce content, and ship — without switching between ten tools.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={fadeUp} style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
              <MagButton href="/signup" variant="primary">Get Started →</MagButton>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          style={{ position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div key={i}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }}
              style={{ width: 1, height: 14, background: "rgba(255,255,255,0.4)" }}
            />
          ))}
        </motion.div>
      </section>

      {/* ── MARQUEE ─────────────────────────────── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "1.1rem 0", overflow: "hidden", background: "rgba(255,255,255,0.02)" }}>
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          style={{ display: "flex", gap: "4rem", whiteSpace: "nowrap" }}
        >
          {[...Array(2)].flatMap((_, repeatIdx) =>
            ["OpenAI", "Anthropic", "Vercel", "Supabase", "React", "Next.js", "TypeScript", "Python", "FastAPI", "Tailwind"].map((t, i) => (
              <span key={`${repeatIdx}-${i}`} style={{ fontSize: "0.8rem", fontWeight: 600, color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em", fontFamily: "var(--font-display)", textTransform: "uppercase" as const }}>{t}</span>
            ))
          )}
        </motion.div>
      </div>

      {/* ── PROBLEM ─────────────────────────────── */}
      <section style={{ padding: "8rem 2rem", maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-100px" }}>
          <motion.p variants={fadeUp} className="font-display"
            style={{ fontSize: "clamp(1.4rem, 4vw, 2.8rem)", fontWeight: 700, lineHeight: 1.3, color: "#fff" }}
          >
            AI writes the code.{" "}
            <span style={{ color: "rgba(255,255,255,0.3)" }}>
              But it doesn&apos;t debug it, explain it, or ship it. And it definitely doesn&apos;t repurpose your content for six platforms in 30 seconds.
            </span>
          </motion.p>

          <motion.div variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginTop: "3.5rem" }}
            className="problem-grid"
          >
            {[
              { icon: "", h: "AI code that almost works", b: "You get an error. You paste it back. Repeat. For hours." },
              { icon: "", h: "Ten tools, zero flow", b: "ChatGPT, Canva, Buffer, Notion… you spend more time switching than creating." },
              { icon: "", h: "Ideas that never ship", b: "Great content stays in drafts. Great code stays broken. ZoriaAI changes that." },
            ].map((item) => (
              <motion.div key={item.h} variants={fadeUp}
                whileHover={{ y: -4, borderColor: "rgba(96,165,250,0.3)" }}
                style={{ padding: "1.75rem 1.5rem", borderRadius: "16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", textAlign: "left", transition: "border-color 0.3s", cursor: "default" }}
              >
                <div style={{ fontSize: "1.6rem", marginBottom: "0.75rem" }}>{item.icon}</div>
                <div className="font-display" style={{ fontWeight: 600, marginBottom: "0.5rem", fontSize: "0.95rem" }}>{item.h}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", lineHeight: 1.6, fontFamily: "var(--font-body)" }}>{item.b}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── BUILD ───────────────────────────────── */}
      <section id="build" style={{ padding: "4rem 2rem 6rem", maxWidth: "1180px", margin: "0 auto" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <motion.div variants={fadeUp} style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span style={{ display: "inline-block", padding: "0.3rem 0.9rem", borderRadius: "6px", background: "rgba(167,139,250,0.12)", border: "1px solid rgba(167,139,250,0.3)", color: "#a78bfa", fontSize: "0.8rem", fontWeight: 600, marginBottom: "1rem", fontFamily: "var(--font-body)" }}>
              For vibe coders &amp; developers
            </span>
            <h2 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, letterSpacing: "-0.03em" }}>
              ZoriaAI <span style={{ color: "#a78bfa" }}>Build</span>
            </h2>
          </motion.div>

          <motion.div variants={stagger} className="feature-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}
          >
            {/* Left: features */}
            <motion.div variants={fadeLeft} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {[
                { title: "Error diagnosis in plain English", desc: "Paste any error — TypeScript, Python, Next.js, anything. ZoriaAI reads the stack trace and tells you exactly what broke and why.", color: "#a78bfa" },
                { title: "Targeted, explained fixes", desc: "Not just the solution — the reasoning. So you understand your own code instead of copy-pasting blindly.", color: "#60a5fa" },
                { title: "Full codebase health check", desc: "Upload a component or file. ZoriaAI reviews it for bugs, edge cases, and improvements.", color: "#2dd4bf" },
                { title: "Deployment failure triage", desc: "Vercel build failed? CI pipeline broken? Paste the log. Get a step-by-step fix.", color: "#f472b6" },
              ].map((f) => (
                <motion.div key={f.title} whileHover={{ x: 6 }}
                  style={{ padding: "1.4rem 1.5rem", borderRadius: "14px", background: "rgba(255,255,255,0.03)", border: `1px solid ${f.color}20`, display: "flex", gap: "1rem", alignItems: "flex-start", cursor: "default", transition: "border-color 0.3s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = `${f.color}50`)}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = `${f.color}20`)}
                >
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: f.color, marginTop: "0.35rem", flexShrink: 0 }} />
                  <div>
                    <div className="font-display" style={{ fontWeight: 600, marginBottom: "0.3rem", fontSize: "0.95rem" }}>{f.title}</div>
                    <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", lineHeight: 1.6, fontFamily: "var(--font-body)" }}>{f.desc}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Right: terminal */}
            <motion.div variants={fadeRight}>
              <motion.div whileHover={{ boxShadow: "0 0 60px rgba(167,139,250,0.2)" }}
                style={{ borderRadius: "18px", background: "#0d1117", border: "1px solid rgba(167,139,250,0.2)", overflow: "hidden", boxShadow: "0 0 40px rgba(167,139,250,0.1)", transition: "box-shadow 0.4s" }}
              >
                <div style={{ padding: "0.85rem 1.25rem", background: "rgba(167,139,250,0.06)", borderBottom: "1px solid rgba(167,139,250,0.15)", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5f57" }} />
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#febc2e" }} />
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#28c840" }} />
                  <span style={{ marginLeft: "0.5rem", color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", fontFamily: "monospace" }}>ZoriaAI Build — Error Analysis</span>
                </div>
                <div style={{ padding: "1.5rem", fontFamily: "monospace", fontSize: "0.82rem" }}>
                  <div style={{ color: "#6b7280", marginBottom: "1rem" }}>// Paste your error below</div>
                  <div style={{ color: "#ef4444", marginBottom: "0.5rem" }}>✗ TypeError: Cannot read properties</div>
                  <div style={{ color: "#6b7280", marginBottom: "0.5rem" }}>&nbsp;&nbsp;of undefined (reading &apos;map&apos;)</div>
                  <div style={{ color: "#6b7280", marginBottom: "1.5rem" }}>&nbsp;&nbsp;at ProductList (components/Products.tsx:24)</div>
                  <div style={{ borderTop: "1px solid #1f2937", paddingTop: "1.25rem" }}>
                    <div style={{ color: "#a78bfa", marginBottom: "0.75rem", fontWeight: 600 }}>✦ ZoriaAI diagnosis</div>
                    <div style={{ color: "#e2e8f0", lineHeight: 1.65, marginBottom: "1rem" }}>
                      <span style={{ color: "#fbbf24" }}>products</span> is{" "}
                      <span style={{ color: "#ef4444" }}>undefined</span> when the component first renders. Add an early return while loading:
                    </div>
                    <div style={{ padding: "0.875rem", background: "rgba(34,197,94,0.08)", borderRadius: "8px", border: "1px solid rgba(34,197,94,0.2)", color: "#34d399", lineHeight: 1.6 }}>
                      {`if (!products) return <Skeleton />`}<br />
                      {`const list = products ?? []`}
                    </div>
                    <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span style={{ padding: "0.3rem 0.75rem", borderRadius: "6px", background: "rgba(167,139,250,0.1)", color: "#a78bfa", fontSize: "0.75rem" }}>Root cause identified</span>
                      <span style={{ padding: "0.3rem 0.75rem", borderRadius: "6px", background: "rgba(52,211,153,0.1)", color: "#34d399", fontSize: "0.75rem" }}>Fix applied</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── CREATE ──────────────────────────────── */}
      <section id="create" style={{ padding: "4rem 2rem 6rem", maxWidth: "1180px", margin: "0 auto" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <motion.div variants={fadeUp} style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span style={{ display: "inline-block", padding: "0.3rem 0.9rem", borderRadius: "6px", background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontSize: "0.8rem", fontWeight: 600, marginBottom: "1rem", fontFamily: "var(--font-body)" }}>
              For content creators &amp; builders
            </span>
            <h2 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, letterSpacing: "-0.03em" }}>
              ZoriaAI <span style={{ color: "#2dd4bf" }}>Create</span>
            </h2>
          </motion.div>

          <motion.div variants={stagger} className="feature-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}
          >
            {/* Left: content studio mock */}
            <motion.div variants={fadeLeft}>
              <motion.div whileHover={{ boxShadow: "0 0 60px rgba(45,212,191,0.2)" }}
                style={{ borderRadius: "18px", background: "#0d1117", border: "1px solid rgba(45,212,191,0.2)", overflow: "hidden", boxShadow: "0 0 40px rgba(45,212,191,0.1)", transition: "box-shadow 0.4s" }}
              >
                <div style={{ padding: "0.85rem 1.25rem", background: "rgba(45,212,191,0.06)", borderBottom: "1px solid rgba(45,212,191,0.15)", color: "#2dd4bf", fontSize: "0.75rem", fontFamily: "monospace", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2dd4bf" }} />
                  ZoriaAI Create — Content Studio
                </div>
                <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                  <div style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.8rem", fontFamily: "monospace", marginBottom: "0.25rem" }}>Input: &quot;Launching ZoriaAI — your AI workspace&quot;</div>
                  {[
                    { platform: "Twitter / X", color: "#60a5fa", text: "We just launched ZoriaAI 🚀 One workspace for developers and creators. Debug code, create content, ship faster. Free to get started. Link in bio." },
                    { platform: "LinkedIn", color: "#a78bfa", text: "After months of building, ZoriaAI is live — the workspace that replaces 10 tools for devs and creators. Start today, no card needed." },
                    { platform: "Instagram caption", color: "#2dd4bf", text: "One idea. Every platform. Zero extra effort. ZoriaAI is here. 🔥" },
                    { platform: "Newsletter hook", color: "#f472b6", text: "Most AI tools generate content. None of them help you ship it. ZoriaAI does both." },
                  ].map((item, i) => (
                    <motion.div key={item.platform}
                      initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.12 + 0.3 }} viewport={{ once: true }}
                      style={{ padding: "0.875rem 1rem", borderRadius: "10px", background: `${item.color}08`, border: `1px solid ${item.color}25` }}
                    >
                      <div style={{ fontSize: "0.7rem", color: item.color, marginBottom: "0.35rem", fontFamily: "monospace" }}>{item.platform}</div>
                      <div style={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.55, fontSize: "0.85rem", fontFamily: "var(--font-body)" }}>{item.text}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            {/* Right: features */}
            <motion.div variants={fadeRight} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {[
                { title: "Write in your voice", desc: "Train ZoriaAI on your tone and brand. Every draft sounds exactly like you — not like a robot.", color: "#2dd4bf" },
                { title: "One idea, every platform", desc: "Type an idea once. Get a tweet, LinkedIn post, Instagram caption, newsletter intro, and YouTube hook — instantly.", color: "#60a5fa" },
                { title: "AI image generation", desc: "Create thumbnails, social covers, and brand visuals without leaving your workspace.", color: "#a78bfa" },
                { title: "Video script & scene planning", desc: "Turn a topic into a full short-form video script with b-roll ideas and CTA suggestions.", color: "#f472b6" },
              ].map((f) => (
                <motion.div key={f.title} whileHover={{ x: 6 }}
                  style={{ padding: "1.4rem 1.5rem", borderRadius: "14px", background: "rgba(255,255,255,0.03)", border: `1px solid ${f.color}20`, display: "flex", gap: "1rem", alignItems: "flex-start", cursor: "default", transition: "border-color 0.3s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = `${f.color}50`)}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = `${f.color}20`)}
                >
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: f.color, marginTop: "0.35rem", flexShrink: 0 }} />
                  <div>
                    <div className="font-display" style={{ fontWeight: 600, marginBottom: "0.3rem", fontSize: "0.95rem" }}>{f.title}</div>
                    <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", lineHeight: 1.6, fontFamily: "var(--font-body)" }}>{f.desc}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── STATS ───────────────────────────────── */}
      <section style={{ padding: "6rem 2rem", background: "linear-gradient(180deg,transparent 0%,rgba(96,165,250,0.03) 50%,transparent 100%)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}
          className="stats-grid"
          style={{ maxWidth: "900px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", textAlign: "center" }}
        >
          {[
            { n: 66, s: "%", label: "of devs frustrated by AI code that almost works" },
            { n: 10, s: "+", label: "tools replaced by one ZoriaAI workspace" },
            { n: 3, s: "×", label: "faster content output for creators" },
            { n: userCount || 2, s: "+", label: "developers already building with ZoriaAI" },
          ].map((stat) => (
            <motion.div key={stat.label} variants={fadeUp} style={{ padding: "1.5rem 1rem" }}>
              <div className="font-display" style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", fontWeight: 800, lineHeight: 1, background: "linear-gradient(135deg,#60a5fa,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: "0.75rem" }}>
                <Counter to={stat.n} suffix={stat.s} />
              </div>
              <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem", lineHeight: 1.55, fontFamily: "var(--font-body)" }}>{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── PROCESS ─────────────────────────────── */}
      <section style={{ padding: "8rem 2rem", maxWidth: "960px", margin: "0 auto", textAlign: "center" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <motion.h2 variants={fadeUp} className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "0.75rem" }}>
            How it works
          </motion.h2>
          <motion.p variants={fadeUp} style={{ color: "rgba(255,255,255,0.35)", marginBottom: "4rem", fontFamily: "var(--font-body)" }}>
            Three steps. No learning curve.
          </motion.p>
          <motion.div variants={stagger} className="problem-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.5rem" }}
          >
            {[
              { n: "01", title: "Drop your problem", body: "Paste your code error, your content idea, or your broken deployment log. Text, screenshots, or files.", color: "#60a5fa" },
              { n: "02", title: "ZoriaAI analyses", body: "The AI identifies the root cause, or drafts your content across every platform — with explanations, not just outputs.", color: "#a78bfa" },
              { n: "03", title: "Review and use it", body: "You stay in control. Apply the fix, edit the copy, or download the visual when it's exactly right.", color: "#2dd4bf" },
            ].map((step) => (
              <motion.div key={step.n} variants={fadeUp}
                whileHover={{ y: -6, borderColor: `${step.color}40` }}
                style={{ padding: "2.25rem 1.75rem", borderRadius: "18px", background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", textAlign: "left", position: "relative", overflow: "hidden", transition: "border-color 0.3s,transform 0.3s", cursor: "default" }}
              >
                <div className="font-display" style={{ position: "absolute", top: "-0.5rem", right: "1rem", fontSize: "5rem", fontWeight: 800, color: `${step.color}10`, lineHeight: 1 }}>{step.n}</div>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: step.color, marginBottom: "1.25rem", boxShadow: `0 0 12px ${step.color}` }} />
                <h3 className="font-display" style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.75rem" }}>{step.title}</h3>
                <p style={{ color: "rgba(255,255,255,0.35)", lineHeight: 1.65, fontSize: "0.9rem", fontFamily: "var(--font-body)" }}>{step.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────── */}
      <section style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.01)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <motion.h2 variants={fadeUp} className="font-display" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 800, letterSpacing: "-0.03em", textAlign: "center", marginBottom: "3rem" }}>
            Early builders
          </motion.h2>
          <motion.div variants={stagger} className="testimonials-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1.25rem" }}
          >
            {TESTIMONIALS.map((t) => (
              <motion.div key={t.name} variants={fadeUp}
                whileHover={{ y: -4, borderColor: `${t.color}35` }}
                style={{ padding: "1.75rem", borderRadius: "16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(8px)", transition: "border-color 0.3s,transform 0.3s", cursor: "default" }}
              >
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                  {Array.from({ length: 5 }).map((_, i) => <span key={i} style={{ color: "#fbbf24", fontSize: "0.8rem" }}>★</span>)}
                </div>
                <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.7, fontSize: "0.9rem", marginBottom: "1.25rem", fontFamily: "var(--font-body)" }}>&ldquo;{t.text}&rdquo;</p>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg,${t.color},${t.color}60)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, color: "#0a0f1e", fontFamily: "var(--font-display)" }}>{t.avatar}</div>
                  <div>
                    <div className="font-display" style={{ fontWeight: 600, fontSize: "0.875rem" }}>{t.name}</div>
                    <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.78rem", fontFamily: "var(--font-body)" }}>{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── PRICING ─────────────────────────────── */}
      <section id="pricing" style={{ padding: "8rem 2rem", maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <motion.h2 variants={fadeUp} className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "0.75rem" }}>Simple pricing</motion.h2>
          <motion.p variants={fadeUp} style={{ color: "rgba(255,255,255,0.35)", marginBottom: "3.5rem", fontFamily: "var(--font-body)" }}>Start free. Upgrade when you&apos;re ready. No surprises.</motion.p>
          <motion.div variants={stagger} className="pricing-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}
          >
            {[
              { name: "Free", price: "$0", desc: "Everything you need to get started.", color: "#60a5fa", features: ["ZoriaAI Build — full access", "ZoriaAI Create — full access", "50 requests per day", "Community support", "Access to all core features"], cta: "Get Started", primary: false },
              { name: "Pro", price: "Coming soon", desc: "For power users who ship every day.", color: "#a78bfa", features: ["Everything in Free", "Custom AI voice training", "Team workspace", "API access", "Advanced analytics"], cta: "Get notified", primary: true },
            ].map((plan) => (
              <motion.div key={plan.name} variants={fadeUp} whileHover={{ y: -6 }}
                style={{ padding: "2.25rem", borderRadius: "20px", background: plan.primary ? `linear-gradient(135deg,${plan.color}15,rgba(255,255,255,0.03))` : "rgba(255,255,255,0.03)", border: `1px solid ${plan.color}${plan.primary ? "40" : "20"}`, textAlign: "left", transition: "transform 0.3s", boxShadow: plan.primary ? `0 0 60px ${plan.color}15` : "none", cursor: "default" }}
              >
                <div className="font-display" style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.3rem" }}>{plan.name}</div>
                <div className="font-display" style={{ fontSize: "2.5rem", fontWeight: 800, color: plan.color, margin: "0.75rem 0 0.3rem" }}>{plan.price}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", marginBottom: "1.75rem", fontFamily: "var(--font-body)" }}>{plan.desc}</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "2rem" }}>
                  {plan.features.map((f) => (
                    <li key={f} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.875rem", color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-body)" }}>
                      <span style={{ color: plan.color, flexShrink: 0, marginTop: "1px" }}>✓</span>{f}
                    </li>
                  ))}
                </ul>
                <motion.a href="/signup" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ display: "block", padding: "0.875rem", borderRadius: "10px", textAlign: "center", textDecoration: "none", fontWeight: 700, fontFamily: "var(--font-display)", fontSize: "0.9rem", background: plan.primary ? `linear-gradient(135deg,${plan.color},#2dd4bf)` : "rgba(255,255,255,0.06)", color: plan.primary ? "#0a0f1e" : "rgba(255,255,255,0.7)", border: plan.primary ? "none" : `1px solid ${plan.color}30` }}
                >
                  {plan.cta}
                </motion.a>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── START BUILDING CTA ─────────────────── */}
      <section style={{ padding: "10rem 2rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Background glow */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "700px", height: "700px", borderRadius: "50%", background: "radial-gradient(circle,rgba(96,165,250,0.07) 0%,rgba(167,139,250,0.04) 40%,transparent 70%)", pointerEvents: "none" }} />

        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} style={{ position: "relative", zIndex: 1 }}>
          {/* Heading */}
          <motion.h2 variants={fadeUp} className="font-display"
            style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, marginBottom: "1.25rem" }}
          >
            <span style={{ background: "linear-gradient(135deg,#fff 0%,rgba(255,255,255,0.55) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Your AI workspace<br />is ready.
            </span>
          </motion.h2>

          <motion.p variants={fadeUp} style={{ color: "rgba(255,255,255,0.35)", maxWidth: "480px", margin: "0 auto 3.5rem", lineHeight: 1.7, fontFamily: "var(--font-body)", fontSize: "1.05rem" }}>
            Stop switching between tools. Start in seconds — no setup, no credit card, no noise.
          </motion.p>

          {/* Feature pick cards */}
          <motion.div variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.25rem", maxWidth: "680px", margin: "0 auto 3rem" }}
            className="pricing-grid"
          >
            {[
              {
                label: "For Developers",
                title: "Start with Build",
                body: "Paste your error. Get a clear explanation and a working fix — instantly.",
                color: "#a78bfa",
                icon: "⚡",
              },
              {
                label: "For Creators",
                title: "Start with Create",
                body: "Drop your idea. Get content ready for every platform in under 2 minutes.",
                color: "#2dd4bf",
                icon: "✦",
              },
            ].map((card) => (
              <motion.a key={card.title} href="#"
                variants={fadeUp}
                whileHover={{ y: -6, borderColor: `${card.color}50`, boxShadow: `0 0 40px ${card.color}18` }}
                style={{
                  padding: "2rem 1.75rem", borderRadius: "18px",
                  background: `linear-gradient(135deg,${card.color}10,rgba(255,255,255,0.02))`,
                  border: `1px solid ${card.color}25`,
                  textAlign: "left", textDecoration: "none",
                  transition: "border-color 0.3s, box-shadow 0.3s, transform 0.3s",
                  display: "block", cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>{card.icon}</div>
                <div style={{ fontSize: "0.72rem", color: card.color, fontFamily: "var(--font-body)", fontWeight: 600, letterSpacing: "0.08em", marginBottom: "0.4rem", textTransform: "uppercase" as const }}>{card.label}</div>
                <div className="font-display" style={{ fontWeight: 700, fontSize: "1.15rem", marginBottom: "0.6rem", color: "#fff" }}>{card.title}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", lineHeight: 1.6, fontFamily: "var(--font-body)" }}>{card.body}</div>
                <div style={{ marginTop: "1.25rem", color: card.color, fontSize: "0.85rem", fontWeight: 700, fontFamily: "var(--font-display)" }}>
                  Get started →
                </div>
              </motion.a>
            ))}
          </motion.div>

          {/* Main CTA button */}
          <motion.div variants={fadeUp}>
            <MagButton href="/signup" variant="primary">
              Launch ZoriaAI — it&apos;s free →
            </MagButton>
          </motion.div>

          <motion.p variants={fadeUp} style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.8rem", marginTop: "1.25rem", fontFamily: "var(--font-body)" }}>
            No credit card. No setup. Start in seconds.
          </motion.p>
        </motion.div>
      </section>

      {/* <motion.a
  href="/signup"
  whileHover={{ scale: 1.04, boxShadow: "0 0 40px rgba(96,165,250,0.5)" }}
  whileTap={{ scale: 0.97 }}
  style={{ padding: "0.875rem 2rem", borderRadius: "12px", background: "linear-gradient(135deg,#60a5fa 0%,#a78bfa 100%)", color: "#0a0f1e", fontWeight: 700, fontSize: "1rem", textDecoration: "none", display: "inline-block", fontFamily: "var(--font-display)", boxShadow: "0 0 30px rgba(96,165,250,0.35)" }}
>
  Launch ZoriaAI — it&apos;s free →
</motion.a> */}

      {/* ── FOOTER ──────────────────────────────── */}
      <footer style={{ padding: "2.5rem 2rem", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
  <ZoriaLogo size={28} />
  <span className="font-display" style={{ fontWeight: 800, fontSize: "1.1rem" }}>
    Zoria<span style={{ color: "#60a5fa" }}>AI</span>
  </span>
</div>
        <div style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.82rem", fontFamily: "var(--font-body)" }}>
          © 2026 ZoriaAI. Built with ♥ in Nigeria.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}> 
  <ZoriaLogo size={28} />
  <span className="font-display" style={{ fontWeight: 800, fontSize: "1.1rem" }}>
    Zoria<span style={{ color: "#60a5fa" }}>AI</span>
  </span>
</div>
      </footer>
    </div>
  );
}
