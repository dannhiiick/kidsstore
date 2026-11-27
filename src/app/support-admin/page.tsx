"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Send, X, MessageSquare, Clock, CheckCircle2, LogOut, Shield } from "lucide-react";
import { NexusLogo } from "@/components/NexusLogo";

export default function SupportAdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [supportName, setSupportName] = useState("");

  const [tickets, setTickets] = useState<any[]>([]);
  const [activeTicket, setActiveTicket] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState<"open" | "closed" | "all">("open");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const user = await res.json();
      if (user.role !== "support" && user.role !== "admin") {
        setError("Access denied. Support accounts only.");
        setLoading(false);
        return;
      }
      setSupportName(user.name);
      setIsLoggedIn(true);
    } catch (err: any) {
      setError(err.message || "Login failed");
    }
    setLoading(false);
  };

  const fetchTickets = async () => {
    const params = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/support${params}`);
    if (res.ok) setTickets(await res.json());
  };

  const fetchMessages = async (ticketId: string) => {
    const res = await fetch(`/api/support/${ticketId}`);
    if (res.ok) {
      const ticket = await res.json();
      setMessages(ticket.messages || []);
      setActiveTicket(ticketId);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isLoggedIn) fetchTickets();
  }, [isLoggedIn, filter]);

  useEffect(() => {
    if (!activeTicket) return;
    const interval = setInterval(() => fetchMessages(activeTicket), 5000);
    return () => clearInterval(interval);
  }, [activeTicket]);

  const handleSendMessage = async () => {
    if (!input.trim() || !activeTicket) return;
    setSending(true);
    await fetch(`/api/support/${activeTicket}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: "support", senderName: supportName, text: input, isSupport: true }),
    });
    setInput("");
    setSending(false);
    fetchMessages(activeTicket);
  };

  const handleCloseTicket = async (ticketId: string) => {
    await fetch(`/api/support/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "closed" }),
    });
    fetchTickets();
    if (activeTicket === ticketId) setActiveTicket(null);
  };

  const handleReopenTicket = async (ticketId: string) => {
    await fetch(`/api/support/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "open" }),
    });
    fetchTickets();
  };

  // Login screen
  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <NexusLogo size={44} />
              <span className="text-3xl font-black tracking-[-0.04em]">NEX<span className="text-[#ff8040]">US</span></span>
            </div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-[#ff8040]" />
              <p className="text-white/40">Support Admin Panel</p>
            </div>
          </div>
          {error && <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{error}</div>}
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#ff8040] focus:outline-none transition-colors" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#ff8040] focus:outline-none transition-colors" />
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-[#ff8040] text-black font-bold hover:bg-[#ff9060] transition-colors disabled:opacity-50">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <div className="mt-6 pt-6 border-t border-white/10 text-xs text-white/40 text-center">
            <p>Demo support accounts:</p>
            <p>support@nexus.io / support123</p>
            <p>help@nexus.io / support123</p>
            <p className="mt-2">Admin: admin@nexus.io / admin123</p>
          </div>
          <div className="mt-4 text-center">
            <Link href="/" className="text-white/40 hover:text-white text-sm font-medium flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> На главную
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const activeTicketData = tickets.find((t: any) => t.id === activeTicket);
  const filteredTickets = filter === "all" ? tickets : tickets.filter((t: any) => t.status === filter);

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Nav */}
      <nav className="h-16 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 md:px-12 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-white/5 text-white/50">
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-semibold">
            <ArrowLeft className="w-4 h-4" /> Назад
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ff8040]/10 border border-[#ff8040]/20">
            <Shield className="w-3.5 h-3.5 text-[#ff8040]" />
            <span className="text-xs font-bold text-[#ff8040]">Support Admin</span>
          </div>
          <span className="text-sm text-white/50 hidden sm:inline">{supportName}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 h-[calc(100vh-64px)] flex flex-col lg:flex-row gap-4 overflow-hidden">
        {/* Ticket list sidebar */}
        <div className={`${sidebarOpen ? "fixed inset-y-0 left-0 z-40 w-80 bg-[#080808] border-r border-white/10" : "hidden"} lg:flex w-80 shrink-0 flex-col border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden mt-0 lg:mt-0`}>
          {sidebarOpen && (
            <div className="absolute inset-0 z-[-1] bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
          )}
          <div className="p-4 border-b border-white/[0.06]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold">Тикеты</h3>
              <span className="text-xs text-white/30">{filteredTickets.length}</span>
            </div>
            <div className="flex gap-1">
              {(["open", "closed", "all"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${filter === f ? "bg-[#ff8040] text-black" : "bg-white/5 text-white/50 hover:bg-white/10"}`}>
                  {f === "open" ? "Открытые" : f === "closed" ? "Закрытые" : "Все"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredTickets.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <MessageSquare className="w-10 h-10 text-white/10 mb-3" />
                <p className="text-white/30 text-sm">Нет тикетов</p>
              </div>
            )}
            {filteredTickets.map((ticket: any) => (
              <button key={ticket.id}
                onClick={() => { setActiveTicket(ticket.id); fetchMessages(ticket.id); setSidebarOpen(false); }}
                className={`w-full text-left p-3 border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${activeTicket === ticket.id ? "bg-[#ff8040]/10 border-l-2 border-l-[#ff8040]" : ""}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold truncate flex-1">{ticket.subject}</span>
                  {ticket.status === "open" ? (
                    <span className="flex items-center gap-1 text-[10px] text-[#ff8040]"><Clock className="w-3 h-3" /> Открыт</span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-green-400"><CheckCircle2 className="w-3 h-3" /> Решён</span>
                  )}
                </div>
                <p className="text-[11px] text-white/25">{ticket.userName} · {ticket.messages?.length || 0} сообщ.</p>
                <p className="text-[10px] text-white/15 mt-1 truncate">{ticket.messages?.[ticket.messages.length - 1]?.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden mt-4 lg:mt-0" style={{ minHeight: "400px" }}>
          {!activeTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <Shield className="w-16 h-16 text-white/10 mb-4" />
              <h3 className="text-lg font-bold mb-2 text-white/60">Support Admin Panel</h3>
              <p className="text-sm text-white/30 max-w-sm">Выберите тикет из списка чтобы ответить пользователю.</p>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-white/[0.06] flex items-center justify-between shrink-0">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold truncate">{activeTicketData?.subject}</h4>
                  <p className="text-[11px] text-white/30">{activeTicketData?.userName} · #{activeTicket?.slice(-6)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {activeTicketData?.status === "open" ? (
                    <button onClick={() => handleCloseTicket(activeTicket)}
                      className="text-[10px] text-white/30 hover:text-green-400 transition-colors px-2 py-1 rounded border border-white/10 hover:border-green-400/30">
                      Закрыть тикет
                    </button>
                  ) : (
                    <button onClick={() => handleReopenTicket(activeTicket)}
                      className="text-[10px] text-white/30 hover:text-[#ff8040] transition-colors px-2 py-1 rounded border border-white/10 hover:border-[#ff8040]/30">
                      Открыть заново
                    </button>
                  )}
                  <button onClick={() => setActiveTicket(null)} className="p-1.5 rounded-lg hover:bg-white/5 text-white/40"><X className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg: any) => (
                  <div key={msg.id}
                    className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.isSupport ? "bg-[#ff8040]/15 text-white self-start rounded-tl-none border border-[#ff8040]/20" : "bg-white/[0.05] text-white/90 self-end rounded-br-none"}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold">{msg.senderName}</span>
                      <span className="text-[9px] text-white/20">
                        {msg.isSupport ? "Поддержка" : "Пользователь"} · {new Date(msg.createdAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-white/70 text-xs leading-relaxed">{msg.text}</p>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              {activeTicketData?.status === "open" && (
                <div className="p-3 border-t border-white/[0.06] flex items-center gap-2 shrink-0">
                  <input value={input} onChange={(e) => setInput(e.target.value)}
                    placeholder="Ответ поддержки..."
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#ff8040] transition-colors" />
                  <button onClick={handleSendMessage} disabled={sending || !input.trim()}
                    className="p-2.5 bg-[#ff8040] text-black rounded-xl hover:bg-[#ff9060] transition-colors disabled:opacity-50">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function Menu({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  );
}
