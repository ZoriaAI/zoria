"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ZoriaLogo from "@/components/ZoriaLogo";
import { supabase } from "@/lib/supabase";
import ReactMarkdown from "react-markdown";

type Message = { role: "user" | "assistant"; content: string; id: string };
type Chat = { id: string; title: string; preview: string; timestamp: string; messages: Message[]; mode?: string };
type Mode = "build" | "create";

const BUILD_SUGGESTIONS = [
  { icon: "🐛", text: "Debug a TypeError in my React component" },
  { icon: "⚡", text: "Why is my Next.js build failing on Vercel?" },
  { icon: "🔍", text: "Review my API route for security issues" },
  { icon: "🛠️", text: "Fix a CORS error in my Express server" },
];

const CREATE_SUGGESTIONS = [
  { icon: "✍️", text: "Write a LinkedIn post about my new product" },
  { icon: "🐦", text: "Turn my blog post into 5 tweets" },
  { icon: "📧", text: "Write a cold email for my SaaS product" },
  { icon: "🎬", text: "Create a YouTube script for a tutorial video" },
];


function AnimatedBackground() {



  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
            <motion.div
        animate={{ x: [0,80,-40,0], y: [0,-60,40,0], scale: [1,1.2,0.9,1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        style={{ position:"absolute", top:"10%", left:"15%", width:500, height:500, borderRadius:"50%",
          background:"radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)", filter:"blur(40px)" }}
      />
      <motion.div
        animate={{ x: [0,-60,50,0], y: [0,80,-30,0], scale: [1,0.8,1.3,1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        style={{ position:"absolute", top:"40%", right:"10%", width:600, height:600, borderRadius:"50%",
          background:"radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)", filter:"blur(50px)" }}
      />
      <motion.div
        animate={{ x: [0,40,-80,0], y: [0,60,-20,0], scale: [1,1.1,0.95,1] }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 6 }}
        style={{ position:"absolute", bottom:"10%", left:"30%", width:400, height:400, borderRadius:"50%",
          background:"radial-gradient(circle, rgba(45,212,191,0.06) 0%, transparent 70%)", filter:"blur(40px)" }}
      />
      <div style={{
        position:"absolute", inset:0,
        backgroundImage:"linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)",
        backgroundSize:"60px 60px",
      }} />
    </div>
  );
}



async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: firstMessage }],
        mode: "title",
      }),
    });
    const data = await res.json();
    return data.reply?.slice(0, 50) || firstMessage.slice(0, 40);
  } catch {
    return firstMessage.slice(0, 40);
  }
}

export default function DashboardPage() {
  const [hoveredMsg, setHoveredMsg] = useState<string | null>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("build");
    const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [greeting, setGreeting] = useState("morning");
  const [loading, setLoading] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const deleteMessage = async (msgId: string) => {
    if (!activeChat) return;
    await supabase.from("messages").delete().eq("id", msgId);
    setChats(prev => prev.map(chat =>
      chat.id === activeChat.id
        ? { ...chat, messages: chat.messages.filter(m => m.id !== msgId) }
        : chat
    ));
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      // Load existing chats
      const { data: chatRows } = await supabase
        .from("chats")
        .select("*, messages(*)")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });
      if (chatRows) {
        const loaded = chatRows.map((ch: any) => ({
          id: ch.id,
          title: ch.title,
          mode: ch.mode,
          preview: ch.messages?.[0]?.content?.slice(0, 60) ?? "",
          timestamp: new Date(ch.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          messages: (ch.messages ?? [])
            .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .map((m: any) => ({ id: m.id, role: m.role, content: m.content })),
        }));
        setChats(loaded);
      }
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const getUserInitials = () => {
    const name = user?.user_metadata?.full_name || user?.email || "U";
    return name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getUserAvatar = () => user?.user_metadata?.avatar_url || null;
  const getUserName = () => user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const getUserEmail = () => user?.email || "";

  const startNewChat = () => setActiveChatId(null);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMessage: Message = { role: "user", content: input.trim(), id: Date.now().toString() };

    let currentChatId = activeChatId;
    if (!currentChatId) {
      const { data: { user } } = await supabase.auth.getUser();
      const title = input.trim().slice(0, 40) + (input.length > 40 ? "…" : "");
      const { data: newChatRow } = await supabase
        .from("chats")
        .insert({ user_id: user!.id, title, mode })
        .select()
        .single();
      const newId = newChatRow?.id ?? Date.now().toString();
      const newChat: Chat = {
        id: newId, title,
        preview: input.trim().slice(0, 60),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newId);
      currentChatId = newId;
    }

    setChats((prev) =>
      prev.map((c) =>
        c.id === currentChatId ? { ...c, messages: [...c.messages, userMessage] } : c
      )
    );
    setInput("");
    setLoading(true);
    // Save user message to Supabase
    await supabase.from("messages").insert({ chat_id: currentChatId, role: "user", content: userMessage.content });

    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const chatMessages = chats.find(ch => ch.id === currentChatId)?.messages ?? [];
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [...chatMessages, userMessage].map(m => ({ role: m.role, content: m.content })),
        mode,
      }),
    });
    const data = await res.json();
    const mockResponse = data.reply ?? "Sorry, something went wrong. Please try again.";

    const assistantMessage: Message = {
      role: "assistant",
      content: mockResponse,
      id: (Date.now() + 1).toString(),
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === currentChatId ? { ...c, messages: [...c.messages, assistantMessage] } : c
      )
    );
    // Save assistant message to Supabase
    await supabase.from("messages").insert({ chat_id: currentChatId, role: "assistant", content: assistantMessage.content });
    setLoading(false);
      const h = new Date().getHours();
      setGreeting(h < 12 ? "morning" : h < 17 ? "afternoon" : "evening");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 200) + "px"; }
  };

  const switchLabel = mode === "build"
    ? { to: "create", label: "Switch to Creator side", icon: "✦" }
    : { to: "build", label: "Switch to Developer side", icon: "⚡" };

  const Sidebar = () => (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 260 : 0, opacity: sidebarOpen ? 1 : 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{
        height: "100vh", background: "#16181d",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column",
        overflow: "hidden", flexShrink: 0, position: "relative", zIndex: 10,
      }}
    >
      <div style={{ padding: "1rem", display: "flex", flexDirection: "column", height: "100%", minWidth: 260 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
            <ZoriaLogo size={28} />
            <span style={{ fontWeight: 800, fontSize: "1rem", letterSpacing: "-0.03em", color: "#fff", fontFamily: "var(--font-display)", whiteSpace: "nowrap" }}>ZoriaAI</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
          </button>
        </div>

        <motion.button
          whileHover={{ background: "rgba(96,165,250,0.1)", borderColor: "rgba(96,165,250,0.3)" }}
          whileTap={{ scale: 0.98 }}
          onClick={startNewChat}
          style={{
            width: "100%", padding: "0.6rem 0.75rem", borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)",
            color: "#fff", fontSize: "0.85rem", fontWeight: 600,
            fontFamily: "var(--font-body)", cursor: "pointer",
            display: "flex", alignItems: "center", gap: "0.5rem",
            marginBottom: "1.25rem", whiteSpace: "nowrap",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          New chat
        </motion.button>

        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
          {chats.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.78rem", textAlign: "center", padding: "1rem 0", fontFamily: "var(--font-body)" }}>No chats yet</p>
          ) : (
            <>
              <p style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.5rem", fontFamily: "var(--font-body)" }}>Recent</p>
              {chats.map((chat, chatIdx) => (
                <motion.button
                  key={chat.id}
                  whileHover={{ background: "rgba(255,255,255,0.06)" }}
                  onClick={() => setActiveChatId(chat.id)}
                  style={{
                    width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "none",
                    background: activeChatId === chat.id ? "rgba(96,165,250,0.1)" : "transparent",
                    color: activeChatId === chat.id ? "#60a5fa" : "rgba(255,255,255,0.7)",
                    fontSize: "0.83rem", fontFamily: "var(--font-body)", cursor: "pointer",
                    textAlign: "left", display: "block", marginBottom: "2px",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                >
                  {chat.title}
                </motion.button>
              ))}
            </>
          )}
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.75rem", marginTop: "0.5rem" }}>
          <motion.button
            whileHover={{ background: "rgba(255,255,255,0.05)" }}
            onClick={() => setProfileOpen(!profileOpen)}
            style={{ width: "100%", padding: "0.6rem 0.5rem", borderRadius: "10px", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.6rem" }}
          >
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#a78bfa,#2dd4bf)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: "#0a0f1e", flexShrink: 0, overflow: "hidden" }}>
              {getUserAvatar() ? <img src={getUserAvatar()} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="avatar" /> : getUserInitials()}
            </div>
            <div style={{ flex: 1, textAlign: "left", overflow: "hidden" }}>
              <p style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 600, fontFamily: "var(--font-body)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getUserName()}</p>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", fontFamily: "var(--font-body)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getUserEmail()}</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
          </motion.button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                style={{ background: "#1a1d23", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "0.4rem", marginBottom: "0.4rem" }}
              >
                {[{ icon: "⚙️", label: "Settings" }, { icon: "💳", label: "Upgrade Plan" }].map(({ icon, label }) => (
                  <button key={label} style={{ width: "100%", padding: "0.55rem 0.75rem", background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "0.82rem", fontFamily: "var(--font-body)", cursor: "pointer", textAlign: "left", borderRadius: "7px", display: "flex", gap: "0.5rem" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                  >{icon} {label}</button>
                ))}
                <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "0.3rem 0" }} />
                <button onClick={handleSignOut}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", background: "none", border: "none", color: "#f87171", fontSize: "0.82rem", fontFamily: "var(--font-body)", cursor: "pointer", textAlign: "left", borderRadius: "7px", display: "flex", gap: "0.5rem" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                >🚪 Sign out</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );

  return (
    <div style={{ display: "flex", height: "100vh", background: "#1E2025", overflow: "hidden", fontFamily: "var(--font-body)" }}>
      <AnimatedBackground />
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>

        {/* Top bar */}
        <div style={{ height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.05)", flexShrink: 0, position: "relative" }}>
          <div style={{ width: 100, display: "flex", alignItems: "center" }}>
            {!sidebarOpen && (
              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ background: "rgba(255,255,255,0.06)" }}
                onClick={() => setSidebarOpen(true)}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
              </motion.button>
            )}
          </div>

          <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setMode(switchLabel.to as Mode)}
              style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.45rem 1rem", borderRadius: "100px",
                border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)",
                color: "rgba(255,255,255,0.8)", fontSize: "0.82rem", fontWeight: 600,
                cursor: "pointer", fontFamily: "var(--font-body)", whiteSpace: "nowrap",
              }}
            >
              <span>{switchLabel.icon}</span>
              {switchLabel.label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M7 16l5-5 5 5M7 8l5 5 5-5"/></svg>
            </motion.button>
          </div>

          <div style={{ width: 100, display: "flex", justifyContent: "flex-end" }}>
            <div style={{
              padding: "0.3rem 0.7rem", borderRadius: "100px",
              background: mode === "build" ? "rgba(96,165,250,0.1)" : "rgba(167,139,250,0.1)",
              border: `1px solid ${mode === "build" ? "rgba(96,165,250,0.2)" : "rgba(167,139,250,0.2)"}`,
              color: mode === "build" ? "#60a5fa" : "#a78bfa",
              fontSize: "0.75rem", fontWeight: 700, fontFamily: "var(--font-body)",
            }}>
              {mode === "build" ? "⚡ Build" : "✦ Create"}
            </div>
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column" }}>
          <AnimatePresence mode="wait">
            {!activeChat ? (
              <motion.div key="empty" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", maxWidth: 640, margin: "0 auto", width: "100%", paddingTop: "3rem" }}
              >
                <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
                  <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }}
                    style={{
                      width: 56, height: 56, borderRadius: "16px",
                      background: mode === "build" ? "linear-gradient(135deg,rgba(96,165,250,0.2),rgba(96,165,250,0.05))" : "linear-gradient(135deg,rgba(167,139,250,0.2),rgba(45,212,191,0.05))",
                      border: `1px solid ${mode === "build" ? "rgba(96,165,250,0.2)" : "rgba(167,139,250,0.2)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "1.6rem", margin: "0 auto 1.25rem",
                    }}
                  >{mode === "build" ? "⚡" : "✦"}</motion.div>
                  <h1 style={{ color: "#fff", fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.03em", fontFamily: "var(--font-display)", margin: "0 0 0.5rem" }}>
                    {mode === "build"
                      ? `Good ${greeting}, ${getUserName().split(" ")[0]}`
                      : "What are you creating today?"}
                  </h1>
                  <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.95rem", fontFamily: "var(--font-body)", margin: 0 }}>
                    {mode === "build" ? "Paste an error, describe a bug, or ask for a code review." : "Drop an idea and get content for every platform in seconds."}
                  </p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", width: "100%" }}>
                  {(mode === "build" ? BUILD_SUGGESTIONS : CREATE_SUGGESTIONS).map(({ icon, text }) => (
                    <motion.button key={text}
                      whileHover={{ background: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.15)" }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setInput(text)}
                      style={{
                        padding: "0.85rem 1rem", borderRadius: "12px",
                        border: `1px solid ${inputFocused ? "rgba(96,165,250,0.5)" : "rgba(255,255,255,0.08)"}`, boxShadow: inputFocused ? "0 0 0 3px rgba(96,165,250,0.15), 0 0 40px rgba(96,165,250,0.15), 0 8px 32px rgba(0,0,0,0.5)" : "0 4px 24px rgba(0,0,0,0.4), 0 1px 4px rgba(0,0,0,0.3)", transition: "all 0.2s", background: "rgba(255,255,255,0.03",
                        color: "rgba(255,255,255,0.65)", fontSize: "0.83rem",
                        fontFamily: "var(--font-body)", cursor: "pointer",
                        textAlign: "left", lineHeight: 1.4,
                        display: "flex", gap: "0.5rem", alignItems: "flex-start",
                      }}
                    ><span>{icon}</span><span>{text}</span></motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ maxWidth: 760, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", paddingBottom: "2rem" }}
              >
                {activeChat.messages.map((msg) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    style={{ padding: "1.5rem 0", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: "1rem", alignItems: "flex-start", flexDirection: msg.role === "user" ? "row-reverse" : "row", position: "relative" }}
                    onMouseEnter={() => setHoveredMsg(msg.id)}
                    onMouseLeave={() => setHoveredMsg(null)}
                  >
                    <div style={{ flexShrink: 0, marginTop: 2 }}>
                      {msg.role === "assistant" ? (
                        <div style={{ width: 34, height: 34, borderRadius: "10px", background: "linear-gradient(135deg,#60a5fa,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: 800, color: "#0a0f1e" }}>Z</div>
                      ) : (
                        <div style={{ width: 34, height: 34, borderRadius: "10px", background: "linear-gradient(135deg,#a78bfa,#2dd4bf)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: "#0a0f1e", overflow: "hidden" }}>
                          {getUserAvatar() ? <img src={getUserAvatar()} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" /> : getUserInitials()}
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "rgba(255,255,255,0.35)", marginBottom: "0.4rem", textAlign: msg.role === "user" ? "right" : "left" }}>
                        {msg.role === "assistant" ? "ZoriaAI" : getUserName().split(" ")[0]}
                      </div>
                      {hoveredMsg === msg.id && (
                        <motion.button
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          onClick={() => deleteMessage(msg.id)}
                          style={{ position: "absolute", top: "1rem", right: msg.role === "user" ? "auto" : "0", left: msg.role === "user" ? "0" : "auto", background: "rgba(255,59,59,0.1)", border: "1px solid rgba(255,59,59,0.2)", borderRadius: "6px", padding: "3px 8px", cursor: "pointer", fontSize: "0.75rem", color: "rgba(255,100,100,0.8)", display: "flex", alignItems: "center", gap: "4px" }}
                          whileHover={{ opacity: 0.8 }}
                        >
                          🗑 Delete
                        </motion.button>
                      )}
                      {msg.role === "user" ? (
                        <div style={{ display: "inline-block", padding: "0.75rem 1.1rem", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "14px 14px 4px 14px", color: "#e2e8f0", fontSize: "0.95rem", lineHeight: 1.65, whiteSpace: "pre-wrap", maxWidth: "85%", float: "right" }}>{msg.content}</div>
                      ) : (
                        <div style={{ color: "rgba(255,255,255,0.88)", fontSize: "0.95rem", lineHeight: 1.75 }}>
                          <ReactMarkdown components={{
                            p: ({node, children}: any) => <div style={{margin: "0 0 1rem"}}>{children}</div>,
                            strong: ({children}) => <strong style={{color: "#fff", fontWeight: 700}}>{children}</strong>,
                            code: ({inline, children}: any) => inline ? <code style={{background: "rgba(96,165,250,0.12)", color: "#93c5fd", padding: "2px 7px", borderRadius: "5px", fontSize: "0.88em", fontFamily: "monospace"}}>{children}</code> : <pre style={{background: "#0d1117", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "1.1rem 1.25rem", overflowX: "auto", margin: "1rem 0"}}><code style={{color: "#e2e8f0", fontSize: "0.88rem", fontFamily: "monospace", lineHeight: 1.7}}>{children}</code></pre>,
                            ul: ({children}) => <ul style={{paddingLeft: "1.5rem", margin: "0.5rem 0 1rem"}}>{children}</ul>,
                            ol: ({children}) => <ol style={{paddingLeft: "1.5rem", margin: "0.5rem 0 1rem"}}>{children}</ol>,
                            li: ({children}) => <li style={{marginBottom: "0.4rem"}}>{children}</li>,
                            h1: ({children}) => <h1 style={{color: "#fff", fontWeight: 700, fontSize: "1.3rem", margin: "1.25rem 0 0.6rem"}}>{children}</h1>,
                            h2: ({children}) => <h2 style={{color: "#fff", fontWeight: 700, fontSize: "1.15rem", margin: "1.25rem 0 0.5rem"}}>{children}</h2>,
                            h3: ({children}) => <h3 style={{color: "#fff", fontWeight: 600, fontSize: "1rem", margin: "1rem 0 0.4rem"}}>{children}</h3>,
                          }}>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ padding: "1.5rem 0", display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                    <div style={{ width: 34, height: 34, borderRadius: "10px", background: "linear-gradient(135deg,#60a5fa,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: 800, color: "#0a0f1e", flexShrink: 0 }}>Z</div>
                    <div style={{ paddingTop: "0.5rem", display: "flex", gap: "5px", alignItems: "center" }}>
                      {[0, 1, 2].map((i) => (
                        <motion.div key={i} animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa" }} />
                      ))}
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input */}
        <div style={{ padding: "0.75rem 1.5rem 1.25rem", borderTop: "1px solid rgba(255,255,255,0.05)", background: "#1E2025", flexShrink: 0 }}>
          <div style={{ maxWidth: 720, margin: "0 auto", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px", padding: "0.75rem 1rem", display: "flex", alignItems: "flex-end", gap: "0.75rem" }}>
            <textarea
              ref={textareaRef}
              value={input}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(e) => { setInput(e.target.value); autoResize(); }}
              onKeyDown={handleKeyDown}
              placeholder={mode === "build" ? "Paste your error, code, or describe the bug…" : "Drop your idea, topic, or content brief…"}
              rows={1}
              style={{ flex: 1, background: "none", border: "none", outline: "none", color: "#fff", fontSize: "0.92rem", fontFamily: "var(--font-body)", resize: "none", lineHeight: 1.6, maxHeight: 200, overflowY: "auto" }}
            />
            <motion.button
              whileHover={{ scale: input.trim() ? 1.08 : 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSend}
              disabled={!input.trim() || loading}
              style={{
                width: 36, height: 36, borderRadius: "10px", border: "none",
                background: input.trim() && !loading
                  ? mode === "build" ? "linear-gradient(135deg,#60a5fa,#a78bfa)" : "linear-gradient(135deg,#a78bfa,#2dd4bf)"
                  : "rgba(255,255,255,0.08)",
                cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, transition: "background 0.2s",
              }}
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%" }} />
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={input.trim() ? "#0a0f1e" : "rgba(255,255,255,0.3)"} strokeWidth="2.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
              )}
            </motion.button>
          </div>
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.15)", fontSize: "0.72rem", marginTop: "0.6rem", fontFamily: "var(--font-body)" }}>
            ZoriaAI can make mistakes. Always verify important code changes.
          </p>
        </div>

      </div>
    </div>
  );
}