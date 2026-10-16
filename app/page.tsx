"use client";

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

/* ─── Motion variants ──────────────────────────────── */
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

/* ─── Cycling word ──────────────────────────────────── */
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

/* ─── Animated counter ──────────────────────────────── */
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
          const dur = 2000;
          const step = 16;
          const total = dur / step;
          let cur = 0;
          const id = setInterval(() => {
            cur++;
            el.textContent = String(Math.round((to * cur) / total));
            if (cur >= total) {
              el.textContent = String(to);
              clearInterval(id);
            }
          }, step);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);

  return (
    <span>
      <span ref={ref}>0</span>
      {suffix}
    </span>
  );
}

/* ─── Magnetic button ──────────────────────────────── */
function MagButton({
  children,
  href,
  variant = "primary",
}: {
  children: React.ReactNode;
  href: string;
  variant?: "primary" | "ghost";
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 30 });
  const sy = useSpring(y, { stiffness: 300, damping: 30 });

  function onMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left - r.width / 2);
    y.set(e.clientY - r.top - r.height / 2);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  const base: React.CSSProperties = {
    padding: "0.875rem 2rem",
    borderRadius: "12px",
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: "1rem",
    textDecoration: "none",
    display: "inline-block",
    cursor: "pointer",
    position: "relative",
    overflow: "hidden",
  };

  const styles: React.CSSProperties =
    variant === "primary"
      ? {
          ...base,
          background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)",
          color: "#0a0f1e",
          boxShadow: "0 0 30px rgba(96,165,250,0.4), 0 0 60px rgba(167,139,250,0.2)",
        }
      : {
          ...base,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "#fff",
          backdropFilter: "blur(8px)",
        };

  return (
    <motion.a
      href={href}
      style={{ x: sx, y: sy, ...styles }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.a>
  );
}

/* ─── Testimonial data ──────────────────────────────── */
const TESTIMONIALS = [
  {
    name: "Adewale Okonkwo",
    role: "Full-Stack Dev",
    text: "I paste my Cursor AI errors into ZoriaAI Build and it explains exactly what went wrong, every single time. It's like having a senior dev on call.",
    avatar: "AO",
    color: "#a78bfa",
  },
  {
    name: "Sade Bello",
    role: "Content Creator",
    text: "ZoriaAI Create turned my 10-minute YouTube idea into a thread, a reel script, and a newsletter draft in under 2 minutes. Unbelievable.",
    avatar: "SB",
    color: "#2dd4bf",
  },
  {
    name: "Chukwuemeka Eze",
    role: "Indie Hacker",
    text: "I've been vibe-coding for 6 months. ZoriaAI Build is the first tool that actually makes me understand my own codebase.",
    avatar: "CE",
    color: "#60a5fa",
  },
  {
    name: "Blessing Adeyemi",
    role: "Digital Creator",
    text: "I used to spend 3 hours repurposing content. Now it's 15 minutes. ZoriaAI Create changed my whole workflow.",
    avatar: "BA",
    color: "#f472b6",
  },
];

/* ─── Main page ─────────────────────────────────────── */
export default function HomePage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
 const heroRef = useRef<HTMLElement>(null);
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

      {/* ── NAV ─────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          padding: "1.1rem 2.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transition: "background 0.4s, backdrop-filter 0.4s, border-color 0.4s",
          background: scrolled ? "rgba(10,15,30,0.85)" : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent",
        }}
      >
        <div
          className="font-display"
          style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em" }}
        >
          Zoria<span style={{ color: "#60a5fa" }}>AI</span>
        </div>

        <div style={{ display: "flex", gap: "2.5rem", alignItems: "center" }}>
          {["Build", "Create", "Pricing"].map((label) => (
            <motion.a
              key={label}
              href={`#${label.toLowerCase()}`}
              whileHover={{ color: "#fff" }}
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: "0.875rem",
                fontWeight: 500,
                textDecoration: "none",
                fontFamily: "var(--font-body)",
              }}
            >
              {label}
            </motion.a>
          ))}
          <motion.a
            href="#waitlist"
            whileHover={{ scale: 1.04, boxShadow: "0 0 24px rgba(96,165,250,0.5)" }}
            whileTap={{ scale: 0.97 }}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
              color: "#0a0f1e",
              fontWeight: 700,
              fontSize: "0.875rem",
              textDecoration: "none",
              fontFamily: "var(--font-display)",
            }}
          >
            Get access
          </motion.a>
        </div>
      </motion.nav>

      {/* ── HERO ─────────────────────────────────────── */}
      <section
        ref={heroRef}
        style={{ position: "relative", height: "100vh", overflow: "hidden" }}
      >
        {/* 3D canvas */}
        <motion.div
          style={{ position: "absolute", inset: 0, y: heroY, zIndex: 1 }}
        >
          <HeroCanvas />
        </motion.div>

        {/* Radial gradient vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, #0a0f1e 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Hero text */}
        <motion.div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10, 
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "0 1.5rem",
            opacity: heroOpacity,
          }}
        >
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <motion.span
                animate={{ boxShadow: ["0 0 12px #60a5fa40", "0 0 24px #a78bfa40", "0 0 12px #60a5fa40"] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.4rem 1.1rem",
                  borderRadius: "999px",
                  border: "1px solid rgba(96,165,250,0.35)",
                  background: "rgba(96,165,250,0.08)",
                  fontSize: "0.8rem",
                  color: "#93c5fd",
                  fontFamily: "var(--font-body)",
                  letterSpacing: "0.02em",
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", display: "inline-block" }} />
                Early access — free to join
              </motion.span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="font-display"
              style={{
                fontSize: "clamp(3.5rem, 9vw, 7.5rem)",
                fontWeight: 800,
                lineHeight: 0.95,
                letterSpacing: "-0.04em",
                maxWidth: "1000px",
              }}
            >
              <span
                style={{
                  background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.6) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                One workspace.
                <br />
              </span>
              <CyclingWord />
            </motion.h1>

            {/* Sub */}
            <motion.p
              variants={fadeUp}
              style={{
                fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
                color: "rgba(255,255,255,0.45)",
                maxWidth: "520px",
                lineHeight: 1.7,
                fontFamily: "var(--font-body)",
              }}
            >
              ZoriaAI gives developers and creators one place to debug
              AI-generated code, produce content, and ship — without
              switching between ten tools.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}
            >
              <MagButton href="#waitlist" variant="primary">
                Join the waitlist →
              </MagButton>
              <MagButton href="#build" variant="ghost">
                See how it works
              </MagButton>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll chevron */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{
            position: "absolute",
            bottom: "2rem",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "4px",
          }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }}
              style={{
                width: 1,
                height: "14px",
                background: "rgba(255,255,255,0.4)",
              }}
            />
          ))}
        </motion.div>
      </section>

      {/* ── MARQUEE ──────────────────────────────────── */}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "1.1rem 0",
          overflow: "hidden",
          background: "rgba(255,255,255,0.02)",
        }}
      >
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          style={{ display: "flex", gap: "4rem", whiteSpace: "nowrap" }}
        >
          {[...Array(2)].flatMap(() =>
            ["OpenAI", "Anthropic", "Vercel", "Supabase", "React", "Next.js", "TypeScript", "Python", "FastAPI", "Tailwind"].map((t) => (
              <span
                key={Math.random()}
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.2)",
                  letterSpacing: "0.1em",
                  fontFamily: "var(--font-display)",
                  textTransform: "uppercase",
                }}
              >
                {t}
              </span>
            ))
          )}
        </motion.div>
      </div>

      {/* ── PROBLEM ──────────────────────────────────── */}
      <section style={{ padding: "8rem 2rem", maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.p
            variants={fadeUp}
            className="font-display"
            style={{
              fontSize: "clamp(1.6rem, 4.5vw, 3rem)",
              fontWeight: 700,
              lineHeight: 1.25,
              color: "#fff",
            }}
          >
            AI writes the code.{" "}
            <span style={{ color: "rgba(255,255,255,0.3)" }}>
              But it doesn't debug it, explain it, or ship it.
              And it definitely doesn't repurpose your content for six platforms in 30 seconds.
            </span>
          </motion.p>

          <motion.div
            variants={stagger}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: "1rem",
              marginTop: "3.5rem",
            }}
          >
            {[
              { icon: "⚡", h: "AI code that almost works", b: "You get an error. You paste it back. Repeat. For hours." },
              { icon: "🔀", h: "Ten tools, zero flow", b: "ChatGPT, Canva, Buffer, Notion… you spend more time switching than creating." },
              { icon: "📉", h: "Ideas that never ship", b: "Great content stays in drafts. Great code stays broken. ZoriaAI changes that." },
            ].map((item) => (
              <motion.div
                key={item.h}
                variants={fadeUp}
                whileHover={{ y: -4, borderColor: "rgba(96,165,250,0.3)" }}
                style={{
                  padding: "1.75rem 1.5rem",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  textAlign: "left",
                  transition: "border-color 0.3s",
                  cursor: "default",
                }}
              >
                <div style={{ fontSize: "1.6rem", marginBottom: "0.75rem" }}>{item.icon}</div>
                <div
                  className="font-display"
                  style={{ fontWeight: 600, marginBottom: "0.5rem", fontSize: "0.95rem" }}
                >
                  {item.h}
                </div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.35)",
                    fontSize: "0.85rem",
                    lineHeight: 1.6,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {item.b}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── BUILD SECTION ────────────────────────────── */}
      <section id="build" style={{ padding: "4rem 2rem 6rem", maxWidth: "1180px", margin: "0 auto" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.div
            variants={fadeUp}
            style={{ textAlign: "center", marginBottom: "3rem" }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "0.3rem 0.9rem",
                borderRadius: "6px",
                background: "rgba(167,139,250,0.12)",
                border: "1px solid rgba(167,139,250,0.3)",
                color: "#a78bfa",
                fontSize: "0.8rem",
                fontWeight: 600,
                marginBottom: "1rem",
                fontFamily: "var(--font-body)",
              }}
            >
              For vibe coders & developers
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
              }}
            >
              ZoriaAI <span style={{ color: "#a78bfa" }}>Build</span>
            </h2>
          </motion.div>

          <motion.div
            variants={stagger}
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
                <motion.div
                  key={f.title}
                  whileHover={{ x: 6 }}
                  style={{
                    padding: "1.4rem 1.5rem",
                    borderRadius: "14px",
                    background: "rgba(255,255,255,0.03)",
                    border: `1px solid ${f.color}20`,
                    display: "flex",
                    gap: "1rem",
                    alignItems: "flex-start",
                    cursor: "default",
                    transition: "border-color 0.3s",
                  }}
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

            {/* Right: animated terminal */}
            <motion.div variants={fadeRight}>
              <motion.div
                whileHover={{ boxShadow: "0 0 60px rgba(167,139,250,0.2), 0 0 120px rgba(167,139,250,0.1)" }}
                style={{
                  borderRadius: "18px",
                  background: "#0d1117",
                  border: "1px solid rgba(167,139,250,0.2)",
                  overflow: "hidden",
                  boxShadow: "0 0 40px rgba(167,139,250,0.1)",
                  transition: "box-shadow 0.4s",
                }}
              >
                {/* Terminal header */}
                <div style={{
                  padding: "0.85rem 1.25rem",
                  background: "rgba(167,139,250,0.06)",
                  borderBottom: "1px solid rgba(167,139,250,0.15)",
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "center",
                }}>
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5f57" }} />
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#febc2e" }} />
                  <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#28c840" }} />
                  <span style={{ marginLeft: "0.5rem", color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", fontFamily: "monospace" }}>
                    ZoriaAI Build — Error Analysis
                  </span>
                </div>

                {/* Terminal body */}
                <div style={{ padding: "1.5rem", fontFamily: "monospace", fontSize: "0.82rem" }}>
                  <div style={{ color: "#6b7280", marginBottom: "1rem" }}>
                    // Paste your error below
                  </div>
                  <div style={{ color: "#ef4444", marginBottom: "0.5rem" }}>
                    ✗ TypeError: Cannot read properties
                  </div>
                  <div style={{ color: "#6b7280", marginBottom: "0.5rem" }}>
                    &nbsp;&nbsp;of undefined (reading &apos;map&apos;)
                  </div>
                  <div style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
                    &nbsp;&nbsp;at ProductList (components/Products.tsx:24)
                  </div>

                  <div style={{ borderTop: "1px solid #1f2937", paddingTop: "1.25rem" }}>
                    <div style={{ color: "#a78bfa", marginBottom: "0.75rem", fontWeight: 600 }}>
                      ✦ ZoriaAI diagnosis
                    </div>
                    <div style={{ color: "#e2e8f0", lineHeight: 1.65, marginBottom: "1rem" }}>
                      <span style={{ color: "#fbbf24" }}>products</span> is{" "}
                      <span style={{ color: "#ef4444" }}>undefined</span> when the component
                      first renders. Your async fetch hasn't resolved yet.
                    </div>
                    <div style={{ marginBottom: "1rem", color: "#9ca3af" }}>
                      Add an early return while loading:
                    </div>
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      style={{
                        padding: "0.875rem",
                        background: "rgba(34,197,94,0.08)",
                        borderRadius: "8px",
                        border: "1px solid rgba(34,197,94,0.2)",
                        color: "#34d399",
                        lineHeight: 1.6,
                      }}
                    >
                      {`if (!products) return <Skeleton />`}
                      <br />
                      {`const list = products ?? []`}
                    </motion.div>
                  </div>

                  <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.5rem" }}>
                    <span style={{ padding: "0.3rem 0.75rem", borderRadius: "6px", background: "rgba(167,139,250,0.1)", color: "#a78bfa", fontSize: "0.75rem" }}>
                      Root cause identified
                    </span>
                    <span style={{ padding: "0.3rem 0.75rem", borderRadius: "6px", background: "rgba(52,211,153,0.1)", color: "#34d399", fontSize: "0.75rem" }}>
                      Fix applied
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── CREATE SECTION ───────────────────────────── */}
      <section id="create" style={{ padding: "4rem 2rem 6rem", maxWidth: "1180px", margin: "0 auto" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.div variants={fadeUp} style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span
              style={{
                display: "inline-block",
                padding: "0.3rem 0.9rem",
                borderRadius: "6px",
                background: "rgba(45,212,191,0.12)",
                border: "1px solid rgba(45,212,191,0.3)",
                color: "#2dd4bf",
                fontSize: "0.8rem",
                fontWeight: 600,
                marginBottom: "1rem",
                fontFamily: "var(--font-body)",
              }}
            >
              For content creators & builders
            </span>
            <h2 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, letterSpacing: "-0.03em" }}>
              ZoriaAI <span style={{ color: "#2dd4bf" }}>Create</span>
            </h2>
          </motion.div>

          <motion.div
            variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}
          >
            {/* Left: content studio mock */}
            <motion.div variants={fadeLeft}>
              <motion.div
                whileHover={{ boxShadow: "0 0 60px rgba(45,212,191,0.2), 0 0 120px rgba(45,212,191,0.1)" }}
                style={{
                  borderRadius: "18px",
                  background: "#0d1117",
                  border: "1px solid rgba(45,212,191,0.2)",
                  overflow: "hidden",
                  boxShadow: "0 0 40px rgba(45,212,191,0.1)",
                  transition: "box-shadow 0.4s",
                }}
              >
                <div style={{
                  padding: "0.85rem 1.25rem",
                  background: "rgba(45,212,191,0.06)",
                  borderBottom: "1px solid rgba(45,212,191,0.15)",
                  color: "#2dd4bf",
                  fontSize: "0.75rem",
                  fontFamily: "monospace",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2dd4bf" }} />
                  ZoriaAI Create — Content Studio
                </div>

                <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                  <div style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.8rem", fontFamily: "monospace", marginBottom: "0.25rem" }}>
                    Input: &quot;Launching ZoriaAI waitlist today&quot;
                  </div>

                  {[
                    { platform: "Twitter / X", color: "#60a5fa", text: "We just opened the ZoriaAI waitlist 🚀 One workspace for developers and creators. Free early access. Link in bio." },
                    { platform: "LinkedIn", color: "#a78bfa", text: "After months of building, we're opening early access to ZoriaAI — the workspace that replaces 10 tools for devs and creators." },
                    { platform: "Instagram caption", color: "#2dd4bf", text: "One idea. Every platform. Zero extra effort. Join ZoriaAI. 🔥" },
                    { platform: "Newsletter hook", color: "#f472b6", text: "Most AI tools generate content. None of them help you ship it. ZoriaAI does both." },
                  ].map((item, i) => (
                    <motion.div
                      key={item.platform}
                      initial={{ opacity: 0, x: -16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.12 + 0.3 }}
                      viewport={{ once: true }}
                      style={{
                        padding: "0.875rem 1rem",
                        borderRadius: "10px",
                        background: `${item.color}08`,
                        border: `1px solid ${item.color}25`,
                      }}
                    >
                      <div style={{ fontSize: "0.7rem", color: item.color, marginBottom: "0.35rem", fontFamily: "monospace" }}>
                        {item.platform}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.55, fontSize: "0.85rem", fontFamily: "var(--font-body)" }}>
                        {item.text}
                      </div>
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
                <motion.div
                  key={f.title}
                  whileHover={{ x: 6 }}
                  style={{
                    padding: "1.4rem 1.5rem",
                    borderRadius: "14px",
                    background: "rgba(255,255,255,0.03)",
                    border: `1px solid ${f.color}20`,
                    display: "flex",
                    gap: "1rem",
                    alignItems: "flex-start",
                    cursor: "default",
                    transition: "border-color 0.3s",
                  }}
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

      {/* ── STATS ───────────────────────────────────── */}
      <section
        style={{
          padding: "6rem 2rem",
          background: "linear-gradient(180deg, transparent 0%, rgba(96,165,250,0.03) 50%, transparent 100%)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: "1rem",
            textAlign: "center",
          }}
        >
          {[
            { n: 66, s: "%", label: "of devs are frustrated by AI code that almost works" },
            { n: 10, s: "+", label: "tools replaced by one ZoriaAI workspace" },
            { n: 3, s: "×", label: "faster content output for creators" },
            { n: 200, s: "+", label: "developers already on the waitlist" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              style={{ padding: "1.5rem 1rem" }}
            >
              <div
                className="font-display"
                style={{
                  fontSize: "clamp(2.2rem, 4vw, 3.5rem)",
                  fontWeight: 800,
                  lineHeight: 1,
                  background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  marginBottom: "0.75rem",
                }}
              >
                <Counter to={stat.n} suffix={stat.s} />
              </div>
              <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem", lineHeight: 1.55, fontFamily: "var(--font-body)" }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── PROCESS ─────────────────────────────────── */}
      <section style={{ padding: "8rem 2rem", maxWidth: "960px", margin: "0 auto", textAlign: "center" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.h2
            variants={fadeUp}
            className="font-display"
            style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "0.75rem" }}
          >
            How it works
          </motion.h2>
          <motion.p
            variants={fadeUp}
            style={{ color: "rgba(255,255,255,0.35)", marginBottom: "4rem", fontFamily: "var(--font-body)" }}
          >
            Three steps. No learning curve.
          </motion.p>

          <motion.div
            variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.5rem", position: "relative" }}
          >
            {[
              { n: "01", title: "Drop your problem", body: "Paste your code error, your content idea, or your broken deployment log. Text, screenshots, or files.", color: "#60a5fa" },
              { n: "02", title: "ZoriaAI analyses", body: "The AI identifies the root cause, or drafts your content across every platform — with explanations, not just outputs.", color: "#a78bfa" },
              { n: "03", title: "Review and use it", body: "You stay in control. Apply the fix, edit the copy, or download the visual when it's exactly right.", color: "#2dd4bf" },
            ].map((step, i) => (
              <motion.div
                key={step.n}
                variants={fadeUp}
                whileHover={{ y: -6, borderColor: `${step.color}40` }}
                style={{
                  padding: "2.25rem 1.75rem",
                  borderRadius: "18px",
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  textAlign: "left",
                  position: "relative",
                  overflow: "hidden",
                  transition: "border-color 0.3s, transform 0.3s",
                  cursor: "default",
                }}
              >
                <div
                  className="font-display"
                  style={{
                    position: "absolute",
                    top: "-0.5rem",
                    right: "1rem",
                    fontSize: "5rem",
                    fontWeight: 800,
                    color: `${step.color}10`,
                    lineHeight: 1,
                  }}
                >
                  {step.n}
                </div>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: step.color, marginBottom: "1.25rem", boxShadow: `0 0 12px ${step.color}` }} />
                <h3 className="font-display" style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.75rem" }}>{step.title}</h3>
                <p style={{ color: "rgba(255,255,255,0.35)", lineHeight: 1.65, fontSize: "0.9rem", fontFamily: "var(--font-body)" }}>{step.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────── */}
      <section style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.01)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          style={{ maxWidth: "1100px", margin: "0 auto" }}
        >
          <motion.h2
            variants={fadeUp}
            className="font-display"
            style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 800, letterSpacing: "-0.03em", textAlign: "center", marginBottom: "3rem" }}
          >
            Early access, early fans
          </motion.h2>

          <motion.div
            variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1.25rem" }}
          >
            {TESTIMONIALS.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4, borderColor: `${t.color}35` }}
                style={{
                  padding: "1.75rem",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  backdropFilter: "blur(8px)",
                  transition: "border-color 0.3s, transform 0.3s",
                  cursor: "default",
                }}
              >
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} style={{ color: "#fbbf24", fontSize: "0.8rem" }}>★</span>
                  ))}
                </div>
                <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.7, fontSize: "0.9rem", marginBottom: "1.25rem", fontFamily: "var(--font-body)" }}>
                  &ldquo;{t.text}&rdquo;
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${t.color}, ${t.color}60)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    color: "#0a0f1e",
                    fontFamily: "var(--font-display)",
                  }}>
                    {t.avatar}
                  </div>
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

      {/* ── PRICING ──────────────────────────────────── */}
      <section id="pricing" style={{ padding: "8rem 2rem", maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.h2
            variants={fadeUp}
            className="font-display"
            style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "0.75rem" }}
          >
            Simple pricing
          </motion.h2>
          <motion.p variants={fadeUp} style={{ color: "rgba(255,255,255,0.35)", marginBottom: "3.5rem", fontFamily: "var(--font-body)" }}>
            Free during early access. No credit card required.
          </motion.p>

          <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            {[
              {
                name: "Early Access",
                price: "Free",
                desc: "Everything during early access.",
                color: "#60a5fa",
                features: ["ZoriaAI Build — full access", "ZoriaAI Create — full access", "Unlimited requests", "Priority support", "Shape the product roadmap"],
                cta: "Join for free",
                primary: false,
              },
              {
                name: "Pro",
                price: "Coming soon",
                desc: "For power users who ship every day.",
                color: "#a78bfa",
                features: ["Everything in Early Access", "Custom AI voice training", "Team workspace", "API access", "Advanced analytics"],
                cta: "Get notified",
                primary: true,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                style={{
                  padding: "2.25rem",
                  borderRadius: "20px",
                  background: plan.primary ? `linear-gradient(135deg, ${plan.color}15, rgba(255,255,255,0.03))` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${plan.color}${plan.primary ? "40" : "20"}`,
                  textAlign: "left",
                  transition: "transform 0.3s",
                  boxShadow: plan.primary ? `0 0 60px ${plan.color}15` : "none",
                  cursor: "default",
                }}
              >
                <div className="font-display" style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.3rem" }}>{plan.name}</div>
                <div className="font-display" style={{ fontSize: "2.5rem", fontWeight: 800, color: plan.color, margin: "0.75rem 0 0.3rem" }}>{plan.price}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", marginBottom: "1.75rem", fontFamily: "var(--font-body)" }}>{plan.desc}</div>

                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "2rem" }}>
                  {plan.features.map((f) => (
                    <li key={f} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.875rem", color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-body)" }}>
                      <span style={{ color: plan.color, flexShrink: 0, marginTop: "1px" }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <motion.a
                  href="#waitlist"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    display: "block",
                    padding: "0.875rem",
                    borderRadius: "10px",
                    textAlign: "center",
                    textDecoration: "none",
                    fontWeight: 700,
                    fontFamily: "var(--font-display)",
                    fontSize: "0.9rem",
                    background: plan.primary ? `linear-gradient(135deg, ${plan.color}, #2dd4bf)` : "rgba(255,255,255,0.06)",
                    color: plan.primary ? "#0a0f1e" : "rgba(255,255,255,0.7)",
                    border: plan.primary ? "none" : `1px solid ${plan.color}30`,
                  }}
                >
                  {plan.cta}
                </motion.a>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── WAITLIST CTA ─────────────────────────────── */}
      <section
        id="waitlist"
        style={{
          padding: "10rem 2rem",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Glow blob */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(96,165,250,0.08) 0%, rgba(167,139,250,0.05) 40%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          style={{ position: "relative", zIndex: 1 }}
        >
          <motion.h2
            variants={fadeUp}
            className="font-display"
            style={{
              fontSize: "clamp(2.5rem, 7vw, 5rem)",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
              marginBottom: "1.25rem",
            }}
          >
            <span
              style={{
                background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.5) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Be first in.
            </span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            style={{
              color: "rgba(255,255,255,0.35)",
              maxWidth: "440px",
              margin: "0 auto 2.5rem",
              lineHeight: 1.7,
              fontFamily: "var(--font-body)",
            }}
          >
            Join the ZoriaAI waitlist. Free during early access.
            No credit card. No noise. Just early access.
          </motion.p>

          <motion.div variants={fadeUp} style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="thanks"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    padding: "1rem 2rem",
                    borderRadius: "12px",
                    background: "rgba(45,212,191,0.1)",
                    border: "1px solid rgba(45,212,191,0.3)",
                    color: "#2dd4bf",
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                  }}
                >
                  ✓ You&apos;re on the list. We&apos;ll reach out soon.
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}
                >
                  <motion.input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    whileFocus={{ borderColor: "#60a5fa", boxShadow: "0 0 20px rgba(96,165,250,0.2)" }}
                    style={{
                      flex: 1,
                      minWidth: "260px",
                      padding: "0.9rem 1.25rem",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.1)",
                      background: "rgba(255,255,255,0.04)",
                      color: "#fff",
                      fontSize: "0.95rem",
                      fontFamily: "var(--font-body)",
                      outline: "none",
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && email.includes("@")) setSubmitted(true);
                    }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.04, boxShadow: "0 0 40px rgba(96,165,250,0.5)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { if (email.includes("@")) setSubmitted(true); }}
                    style={{
                      padding: "0.9rem 2rem",
                      borderRadius: "12px",
                      border: "none",
                      background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
                      color: "#0a0f1e",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      cursor: "pointer",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    Join waitlist
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </section>

      {/* ── FOOTER ───────────────────────────────────── */}
      <footer
        style={{
          padding: "2.5rem 2rem",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div className="font-display" style={{ fontWeight: 800, fontSize: "1.1rem" }}>
          Zoria<span style={{ color: "#60a5fa" }}>AI</span>
        </div>
        <div style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.82rem", fontFamily: "var(--font-body)" }}>
          © {new Date().getFullYear()} ZoriaAI. Built with 🔥 in Nigeria.
        </div>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          {["Twitter", "GitHub", "LinkedIn"].map((s) => (
            <a
              key={s}
              href="#"
              style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.82rem", textDecoration: "none", fontFamily: "var(--font-body)", transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.25)")}
            >
              {s}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}