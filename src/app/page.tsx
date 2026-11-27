"use client";

import { useEffect, useRef, useState, createContext, useContext } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { NexusLogo, NexusWordmark } from "@/components/NexusLogo";
import {
  ArrowRight, Search, ShoppingCart, Menu, X, Star, ChevronRight,
  Mail, Globe, Sparkles, Zap, Heart, Package, Palette,
  Code2, Layers, PenTool, Music, Camera, Box, Instagram, Twitter, Github,
  TrendingUp, Shield, Clock, Download, Eye, Share2, ChevronLeft,
  MessageSquare, Send, Trash2
} from "lucide-react";
import { T, LangCtx, useLang, type Lang } from "@/lib/i18n";

const GlobalScene = dynamic(
  () => import("@/components/3d/GlobalScene").then((m) => m.GlobalScene),
  { ssr: false }
);

/* ─── Data ─── */
const CATEGORIES = [
  { nameEn: "3D Assets", nameRu: "3D Активы", icon: <Box className="w-6 h-6" />, count: "2.4K" },
  { nameEn: "UI Kits", nameRu: "UI Киты", icon: <Layers className="w-6 h-6" />, count: "1.8K" },
  { nameEn: "Shaders", nameRu: "Шейдеры", icon: <Code2 className="w-6 h-6" />, count: "890" },
  { nameEn: "Motion Graphics", nameRu: "Моушн Графика", icon: <Zap className="w-6 h-6" />, count: "1.2K" },
  { nameEn: "Textures", nameRu: "Текстуры", icon: <Palette className="w-6 h-6" />, count: "3.1K" },
  { nameEn: "Icons", nameRu: "Иконки", icon: <PenTool className="w-6 h-6" />, count: "5.6K" },
  { nameEn: "Audio", nameRu: "Аудио", icon: <Music className="w-6 h-6" />, count: "780" },
  { nameEn: "Illustrations", nameRu: "Иллюстрации", icon: <Camera className="w-6 h-6" />, count: "2.9K" },
];

/* ─── useScrollDirection Hook ─── */
function useScrollDirection() {
  const [scrollDir, setScrollDir] = useState<"up" | "down">("down");
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const handler = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          setScrollDir(currentY > lastY ? "down" : "up");
          setScrollY(currentY);
          lastY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);
  return { scrollDir, scrollY };
}

/* ─── Section with scroll-direction fade ─── */
function FadeSection({ children, className = "", sectionIndex = 0, id }: { children: React.ReactNode; className?: string; sectionIndex?: number; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollDir, scrollY } = useScrollDirection();
  const [isPast, setIsPast] = useState(false);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const check = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      const past = rect.bottom < 0;
      setIsInView(inView);
      setIsPast(past);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [scrollY]);

  const shouldFade = isPast && scrollDir === "down";

  return (
    <motion.section
      ref={ref as React.RefObject<HTMLElement>}
      id={id}
      className={className}
      animate={{
        opacity: shouldFade ? 0 : 1,
        pointerEvents: shouldFade ? "none" : "auto",
      }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{ willChange: "opacity" }}
    >
      {children}
    </motion.section>
  );
}

/* ─── Helpers ─── */
function SectionReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function GlassCard({ children, className = "", hover = true }: { children: React.ReactNode; className?: string; hover?: boolean }) {
  return (
    <div className={`rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-xl transition-all duration-500 ${hover ? "hover:border-[#ff8040]/20 hover:bg-white/[0.06] hover:shadow-[0_8px_40px_rgba(255,128,64,0.06)]" : ""} ${className}`}>
      {children}
    </div>
  );
}

/* ─── Language Switcher ─── */
function LangSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center gap-1 p-1 rounded-full border border-white/10 bg-white/[0.03]">
      {(["en", "ru"] as Lang[]).map((l) => (
        <button key={l} onClick={() => setLang(l)}
          className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase transition-all duration-200 ${lang === l ? "bg-[#ff8040] text-black" : "text-white/40 hover:text-white"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

/* ─── Navigation ─── */
function Navigation() {
  const { lang, setLang } = useLang();
  const t = T[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);

  const fetchCart = () => {
    fetch("/api/cart?userId=u4").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setCartItems(data);
    });
  };

  useEffect(() => {
    fetchCart();
    window.addEventListener("cart-updated", fetchCart);
    return () => window.removeEventListener("cart-updated", fetchCart);
  }, []);

  const handleRemoveCartItem = async (id: string) => {
    await fetch(`/api/cart/${id}`, { method: "DELETE" });
    fetchCart();
  };

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navItems = [
    { label: t.navExplore, href: "/catalog" },
    { label: t.navCategories, href: "#categories" },
    { label: t.navAbout, href: "#about" },
    { label: t.navSupport, href: "/support" },
  ];

  return (
    <motion.nav initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.8 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "bg-black/70 backdrop-blur-xl border-b border-white/[0.06]" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3 group">
          <div className="relative">
            <NexusLogo size={36} />
            <div className="absolute inset-0 rounded-[10px] ring-1 ring-white/10 group-hover:ring-[#ff8040]/40 transition-all" />
          </div>
          <span className="text-[22px] font-black tracking-[-0.04em] hidden sm:block">
            NEX<span className="text-[#ff8040]">US</span>
          </span>
        </a>
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-[13px] font-medium text-white/50 hover:text-white transition-colors duration-300 relative group">
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#ff8040] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <LangSwitcher />
          <button className="p-2.5 rounded-xl hover:bg-white/5 transition-colors"><Search className="w-4 h-4 text-white/50" /></button>
          <button onClick={() => setCartOpen(true)} className="p-2.5 rounded-xl hover:bg-white/5 transition-colors relative">
            <ShoppingCart className="w-4 h-4 text-white/50" />
            {cartItems.length > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#ff8040] rounded-full text-[9px] font-bold text-black flex items-center justify-center">{cartItems.length}</span>}
          </button>
          <a href="/dashboard" className="ml-1 px-5 py-2 rounded-full bg-[#ff8040] text-black text-[13px] font-bold hover:bg-[#ff9060] transition-all hover:shadow-[0_0_25px_rgba(255,128,64,0.4)]">
            {t.signIn}
          </a>
        </div>
        <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/90 backdrop-blur-xl border-t border-white/5 overflow-hidden">
            <div className="px-6 py-4 flex flex-col gap-4">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="text-lg font-medium py-2" onClick={() => setMenuOpen(false)}>{item.label}</a>
              ))}
              <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-2">
                <LangSwitcher />
                <button onClick={() => { setMenuOpen(false); setCartOpen(true); }} className="p-2 relative rounded-xl hover:bg-white/5">
                  <ShoppingCart className="w-5 h-5 text-white/50" />
                </button>
              </div>
              <a href="/dashboard" className="mt-2 px-4 py-3 rounded-full bg-[#ff8040] text-black text-center text-sm font-bold w-full">
                {t.signIn}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {cartOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-sm h-full bg-[#080808] border-l border-white/10 shadow-2xl flex flex-col">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xl font-black flex items-center gap-2"><ShoppingCart className="w-5 h-5" /> {t.cart}</h3>
                <button onClick={() => setCartOpen(false)} className="p-2 rounded-xl hover:bg-white/5 text-white/50"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 flex flex-col p-6 overflow-y-auto">
                {cartItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <Package className="w-16 h-16 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">{t.emptyCart}</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/10 relative">
                        <img src={item.image} className="w-16 h-16 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{item.productTitle}</p>
                          <p className="text-[#ff8040] font-black text-xs">{item.price} {item.currency}</p>
                        </div>
                        <button onClick={() => handleRemoveCartItem(item.id)} className="p-2 hover:text-red-400 text-white/40 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-6 border-t border-white/10">
                {cartItems.length > 0 ? (
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-white/50 text-sm">Total</span>
                    <span className="text-xl font-black text-[#ff8040]">{cartItems.reduce((acc, i) => acc + i.price, 0).toFixed(2)} ETH</span>
                  </div>
                ) : null}
                <a href={cartItems.length > 0 ? `/checkout/cart` : `/catalog`} onClick={() => setCartOpen(false)} className="block w-full py-4 rounded-xl bg-[#ff8040] text-black text-center font-bold hover:bg-[#ff9060] transition-colors shadow-[0_0_20px_rgba(255,128,64,0.3)]">
                  {cartItems.length > 0 ? t.buyNow : t.exploreLabel}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* ─── Hero ─── */
function HeroSection() {
  const { lang } = useLang();
  const t = T[lang];
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center pt-16">
      <motion.div style={{ y, opacity }} className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#ff8040]/20 bg-[#ff8040]/5">
          <div className="w-2 h-2 rounded-full bg-[#ff8040] animate-pulse" />
          <span className="text-xs font-semibold text-[#ff8040] uppercase tracking-wider">{t.live}</span>
        </motion.div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black leading-[0.9] tracking-tight mb-8">
          <motion.span initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }} className="block">{t.hero1}</motion.span>
          <motion.span initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }} className="block text-[#ff8040]">{t.hero2}</motion.span>
          <motion.span initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }} className="block">{t.hero3}</motion.span>
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
          className="text-base sm:text-lg md:text-xl text-white/40 max-w-xl mx-auto mb-10 leading-relaxed">{t.heroSub}</motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <a href="/catalog" className="group px-8 py-4 rounded-full bg-[#ff8040] text-black font-bold text-sm flex items-center gap-2 hover:bg-[#ff9060] transition-all hover:shadow-[0_0_40px_rgba(255,128,64,0.4)]">
            {t.explore} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <a href="/become-seller" className="px-8 py-4 rounded-full border border-white/10 text-white font-bold text-sm hover:border-white/25 hover:bg-white/[0.03] transition-all">{t.becomeSeller}</a>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
          {[{ v: "12K+", l: t.products }, { v: "3.2K", l: t.creators }, { v: "89K+", l: t.sales }, { v: "4.9", l: t.rating }].map((s, i) => (
            <div key={i} className="text-center p-3 sm:p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
              <div className="text-xl sm:text-2xl md:text-3xl font-black text-[#ff8040]">{s.v}</div>
              <div className="text-[10px] sm:text-[11px] text-white/30 uppercase tracking-wider mt-1">{s.l}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 rounded-full border border-white/15 flex items-start justify-center p-2">
          <div className="w-1 h-2 rounded-full bg-[#ff8040]" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Categories ─── */
function ScrollCategoryCard({ category, index }: { category: typeof CATEGORIES[0]; index: number }) {
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const cardOpacity = useTransform(scrollYProgress, [0, 0.3], [0, 1]);
  const cardX = useTransform(scrollYProgress, [0, 0.3], [index % 2 === 0 ? -30 : 30, 0]);
  const iconScale = useTransform(scrollYProgress, [0.05, 0.35], [0, 1]);
  const textOpacity = useTransform(scrollYProgress, [0.15, 0.4], [0, 1]);
  const textOpacity2 = useTransform(scrollYProgress, [0.25, 0.5], [0, 1]);

  return (
    <div ref={ref}>
      <motion.button
        style={{ opacity: cardOpacity, x: cardX }}
        onClick={() => { window.location.href = `/catalog?tag=${category.nameEn}`; }}
        className="w-full text-left rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-xl p-5 sm:p-6 group cursor-pointer transition-all duration-500 hover:border-[#ff8040]/20 hover:bg-white/[0.06] hover:shadow-[0_8px_40px_rgba(255,128,64,0.06)] relative z-20">
        <motion.div style={{ scale: iconScale }} className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#ff8040]/10 to-[#ff8040]/5 flex items-center justify-center text-[#ff8040] mb-4 group-hover:scale-110 transition-transform">
          {category.icon}
        </motion.div>
        <motion.h4 style={{ opacity: textOpacity }} className="font-bold text-sm sm:text-base group-hover:text-[#ff8040] transition-colors">{lang === "ru" ? category.nameRu : category.nameEn}</motion.h4>
        <motion.p style={{ opacity: textOpacity2 }} className="text-[11px] text-white/25 mt-1">{category.count} {lang === "ru" ? "товаров" : "items"}</motion.p>
      </motion.button>
    </div>
  );
}

function CategoriesSection() {
  const { lang } = useLang();
  const t = T[lang];
  const headerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: hp } = useScroll({ target: headerRef, offset: ["start end", "start center"] });
  const hY = useTransform(hp, [0, 1], [50, 0]);
  const hO = useTransform(hp, [0, 1], [0, 1]);

  return (
    <FadeSection id="categories" className="py-20 sm:py-32 relative z-10" sectionIndex={1}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div ref={headerRef} style={{ y: hY, opacity: hO }} className="text-center mb-10 sm:mb-14">
          <p className="text-[#ff8040] text-sm font-bold uppercase tracking-widest mb-2">{t.categories}</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black">{t.browseByType}</h2>
        </motion.div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORIES.map((cat, i) => <ScrollCategoryCard key={cat.nameEn} category={cat} index={i} />)}
        </div>
      </div>
    </FadeSection>
  );
}

/* ─── About ─── */
function AboutSection() {
  const { lang } = useLang();
  const t = T[lang];
  const features = [
    { icon: <Shield className="w-5 h-5" />, title: t.verifiedSellers, desc: t.verifiedDesc },
    { icon: <TrendingUp className="w-5 h-5" />, title: t.fairPricing, desc: t.fairDesc },
    { icon: <Clock className="w-5 h-5" />, title: t.instantDelivery, desc: t.instantDesc },
  ];

  return (
    <FadeSection id="about" className="py-20 sm:py-32 relative z-10" sectionIndex={2}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
          <SectionReveal>
            <div>
              <p className="text-[#ff8040] text-sm font-bold uppercase tracking-widest mb-2">{t.about}</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-6 leading-tight">{t.builtFor} <span className="text-[#ff8040]">{t.creators2}</span>, {t.by} <span className="text-[#00d4ff]">{t.creators2}</span></h2>
              <p className="text-white/40 leading-relaxed mb-8 text-sm sm:text-base">{t.aboutDesc}</p>
              <div className="space-y-4">
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:border-[#ff8040]/15 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-[#ff8040]/10 flex items-center justify-center text-[#ff8040] shrink-0">{f.icon}</div>
                    <div><h4 className="font-bold text-sm mb-0.5">{f.title}</h4><p className="text-xs text-white/35 leading-relaxed">{f.desc}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </SectionReveal>
          <SectionReveal>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[{ v: "12K+", l: t.digitalProducts }, { v: "3.2K", l: t.activeSellers }, { v: "$4.2M", l: t.totalVolume }, { v: "98%", l: t.satisfaction }].map((s, i) => (
                <div key={i} className="p-4 sm:p-6 rounded-2xl border border-white/5 bg-white/[0.02] text-center">
                  <div className="text-2xl sm:text-3xl font-black text-[#ff8040] mb-1">{s.v}</div>
                  <div className="text-[10px] sm:text-[11px] text-white/30 uppercase tracking-wider">{s.l}</div>
                </div>
              ))}
            </div>
          </SectionReveal>
        </div>
      </div>
    </FadeSection>
  );
}

/* ─── Newsletter ─── */
function NewsletterSection() {
  const { lang } = useLang();
  const t = T[lang];
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (email) { setSubmitted(true); setEmail(""); setTimeout(() => setSubmitted(false), 3000); } };

  return (
    <FadeSection className="py-20 sm:py-32 relative z-10" sectionIndex={3}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <SectionReveal>
          <GlassCard className="p-6 sm:p-8 md:p-12 text-center relative overflow-hidden" hover={false}>
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-[#ff8040]/5 rounded-full blur-[80px]" />
            <div className="relative z-10">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black mb-2">{t.stayInLoop}</h3>
              <p className="text-white/35 mb-8 text-sm">{t.newsletter}</p>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <div className="flex-1 relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#ff8040] transition-colors" />
                </div>
                <button type="submit" className="px-6 py-3 rounded-xl bg-[#ff8040] text-black font-bold text-sm hover:bg-[#ff9060] transition-all hover:shadow-[0_0_25px_rgba(255,128,64,0.3)] whitespace-nowrap flex items-center justify-center gap-2">
                  {submitted ? <><Sparkles className="w-4 h-4" />{t.done}</> : <>{t.subscribe} <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            </div>
          </GlassCard>
        </SectionReveal>
      </div>
    </FadeSection>
  );
}

/* ─── Footer ─── */
function Footer() {
  const { lang } = useLang();
  return (
    <footer className="relative z-10 pt-12 sm:pt-20 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 mb-12 sm:mb-16">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff8040] to-[#cc4400] flex items-center justify-center"><Sparkles className="w-4 h-4 text-black" /></div>
              <span className="text-lg font-extrabold">NEX<span className="text-[#ff8040]">US</span></span>
            </div>
            <p className="text-xs text-white/25 leading-relaxed mb-4">{lang === "ru" ? "Креативный маркетплейс цифрового искусства и инноваций." : "The creative marketplace where digital art meets innovation."}</p>
            <div className="flex gap-2">
              {[Twitter, Instagram, Globe, Github].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg border border-white/5 flex items-center justify-center text-white/25 hover:text-[#ff8040] hover:border-[#ff8040]/20 transition-all"><Icon className="w-3.5 h-3.5" /></a>
              ))}
            </div>
          </div>
          {[
            { t: lang === "ru" ? "Маркетплейс" : "Marketplace", items: lang === "ru" ? ["Каталог","Категории","Новинки","Тренды"] : ["Explore","Categories","New Drops","Trending"] },
            { t: lang === "ru" ? "Компания" : "Company", items: lang === "ru" ? ["О Нас","Карьера","Блог","Пресса"] : ["About Us","Careers","Blog","Press"] },
            { t: lang === "ru" ? "Поддержка" : "Support", items: lang === "ru" ? ["Центр Помощи","Чат Поддержки","API Docs","Статус"] : ["Help Center","Live Chat","API Docs","Status"] },
          ].map((col) => (
            <div key={col.t}>
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-4">{col.t}</h4>
              <ul className="space-y-2.5">
                {col.items.map((item) => (
                  <li key={item}><a href="#" className="text-sm text-white/25 hover:text-[#ff8040] transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/15">&copy; 2026 NEXUS. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-white/15 hover:text-white/30 transition-colors">Privacy</a>
            <a href="#" className="text-xs text-white/15 hover:text-white/30 transition-colors">Terms</a>
            <a href="#" className="text-xs text-white/15 hover:text-white/30 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── Home Page ─── */
export default function HomePage() {
  const [lang, setLang] = useState<Lang>("ru");

  return (
    <LangCtx.Provider value={{ lang, setLang }}>
      <main className="relative bg-black text-white overflow-hidden">
        <GlobalScene />
        <Navigation />
        <HeroSection />
        <CategoriesSection />
        <AboutSection />
        <NewsletterSection />
        <Footer />
      </main>
    </LangCtx.Provider>
  );
}
