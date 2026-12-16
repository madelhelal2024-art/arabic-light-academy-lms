"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { instructors } from "@/lib/seed";

export const inst = (id: string) => instructors.find((i) => i.id === id) || instructors[0];

/* ================= line icons (stroke, currentColor) ================= */
const P: Record<string, React.ReactNode> = {
  chev: <path d="m6 9 6 6 6-6" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3Z" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  heart: <path d="M19.8 5.1a5 5 0 0 0-7.1 0L12 5.8l-.7-.7a5 5 0 1 0-7.1 7.1l7.8 7.8 7.8-7.8a5 5 0 0 0 0-7.1Z" />,
  book: <><path d="M12 6c-1.8-1.6-4.2-2.4-8-2.4v15c3.8 0 6.2.8 8 2.4 1.8-1.6 4.2-2.4 8-2.4v-15c-3.8 0-6.2.8-8 2.4Z" /><path d="M12 6v15" /></>,
  play: <><circle cx="12" cy="12" r="9" /><path d="m10 8.5 6 3.5-6 3.5Z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16.5 5.2a3.5 3.5 0 0 1 0 5.9M18.6 15.3c1.6.7 2.6 2.2 3 4.7" /></>,
  cap: <><path d="m12 4 10 4.5-10 4.5L2 8.5Z" /><path d="M6.5 10.8V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-5.2M22 8.5V15" /></>,
  award: <><circle cx="12" cy="9" r="6" /><path d="m8.5 14-2 7 5.5-3 5.5 3-2-7" /></>,
  chart: <path d="M4 20V10m6 10V4m6 16v-8m4 8H2" />,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18M16.5 15h.01" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5.5" /></>,
  pause: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7m4-7v7" /></>,
  spark: <path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></>,
  flame: <path d="M12 3c1 3-2 4.5-2 7a4 4 0 0 0 8 0c0-1.5-.5-2.5-1.2-3.8C18.3 8 20 10 20 13a8 8 0 1 1-16 0c0-4.5 4-6.5 5.5-10 .7 1.5 1.8 2.3 2.5 0Z" />,
  layers: <><path d="m12 3 9 5-9 5-9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  refresh: <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4.5h-4.5" />,
  pen: <path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4.2 1.2L5 16Z" />,
  inbox: <><path d="M3 13h5l2 3h4l2-3h5" /><path d="M5.5 5h13L21 13v6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19v-6Z" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />,
  pin: <><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.8" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M3.5 10h17M8 3v4m8-4v4" /></>,
  doc: <><path d="M7 3h7l4 4v14H7Z" /><path d="M14 3v4h4M10 12h5m-5 4h5" /></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" />,
  chevup: <path d="m6 15 6-6 6 6" />,
  logout: <><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
  home: <><path d="m3 10.5 9-7.5 9 7.5" /><path d="M5 9.5V21h14V9.5" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>,
  video: <><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" /><path d="m15.5 10.5 5.5-3.5v10l-5.5-3.5" /></>,
  share: <><rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M12 13.5V8m0 0-2.5 2.5M12 8l2.5 2.5M9 20.5h6" /></>,
  chat: <path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12Z" />,
  hand: <path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5v-1a1.5 1.5 0 0 1 3 0V11m0-6a1.5 1.5 0 0 1 3 0v7m0-4.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1c-2.8 0-4.4-1.2-6-3.6L4.2 14c-.5-.8-.3-1.8.5-2.2.7-.4 1.6-.1 2 .6L8 14" />,
};
export function Icon({ name, size }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={size ? { width: size, height: size } : undefined}>
      {P[name] || P.book}
    </svg>
  );
}


/* ================= logo: open book, orange/grey, AL (mark alone) ================= */
export function LogoMark({ size = 48, light = false }: { size?: number; light?: boolean }) {
  const grey = light ? "#ffffff" : "#6b7280";
  const ink = light ? "#ffffff" : "#4A2A18";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Arabic Light Academy">
      {/* sun rays above the book */}
      <circle cx="32" cy="8" r="3.4" fill="#E67E22" />
      <g stroke="#E67E22" strokeWidth="2.4" strokeLinecap="round">
        <path d="M32 1v2.6M21 3.6l1.8 1.8M43 3.6l-1.8 1.8" />
      </g>
      {/* open book outline, linear style */}
      <path d="M32 22C26 16.8 17.5 15 7 16.8v33C17.5 48 26 49.8 32 55Z"
        fill="none" stroke={grey} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 22c6-5.2 14.5-7 25-5.2v33C46.5 48 38 49.8 32 55Z"
        fill="none" stroke="#E67E22" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 22v33" stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity=".55" />
      {/* A on the left page, L on the right page */}
      <g fill="none" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13.5 44 19.5 29l6 15M15.8 38.5h7.4" />
      </g>
      <g fill="none" stroke="#E67E22" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M41 29v15h9.5" />
      </g>
    </svg>
  );
}

/* Logo alone, no wordmark beside it (as on the original). */
export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <Link href="/" className="logo" aria-label="Arabic Light Academy">
      <span className="mark" style={{ width: size, height: size }}>
        <LogoMark size={size} light={light} />
      </span>
    </Link>
  );
}

/* ================= header + left drawer ================= */
const NAV: [string, string][] = [
  ["الرئيسية", "/"],
  ["من نحن", "/about"],
  ["الدورات", "/courses"],
  ["الأسعار", "/pricing"],
  ["المدونة", "/blog"],
  ["الأسئلة الشائعة", "/faq"],
  ["الجلسات المباشرة", "/live"],
  ["المكتبة", "/books"],
  ["آراء العملاء", "/testimonials"],
  ["معرض الصور", "/gallery"],
  ["تواصل معنا", "/contact"],
  ["سياسة الخصوصية", "/privacy"],
  ["الشروط والأحكام", "/terms"],
];

export function Header() {
  const { state, logout } = useStore();
  const [open, setOpen] = useState(false);
  const [en, setEn] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open ]);

  const switchLang = () => {
    const h = document.documentElement;
    const next = !en;
    setEn(next);
    h.lang = next ? "en" : "ar";
    h.dir = next ? "ltr" : "rtl";
  };
  const close = () => setOpen(false);

  return (
    <header className="top">
      <div className="wrap topbar">
        <Logo size={40} />
        <nav className="desktop-nav" aria-label="التنقل الرئيسي">
          <span className="desktop-nav-item has-drop">
            التصنيفات <Icon name="chev" size={14} />
            <span className="cat-drop">
              <Link href="/courses?cat=العربية">اللغة العربية</Link>
              <Link href="/courses?cat=التجويد">القرآن والتجويد</Link>
              <Link href="/courses?cat=الدراسات الإسلامية">الدراسات الإسلامية</Link>
              <Link href="/courses?cat=الأطفال">برامج الأطفال</Link>
            </span>
          </span>
          <Link href="/" className={pathname === "/" ? "on" : undefined}>الرئيسية</Link>
          <Link href="/#programs">البرامج</Link>
          <Link href="/about" className={pathname === "/about" ? "on" : undefined}>من نحن</Link>
          <Link href="/courses" className={pathname === "/courses" ? "on" : undefined}>الدورات</Link>
          <Link href="/books" className={pathname === "/books" ? "on" : undefined}>المكتبة</Link>
          <Link href="/blog" className={pathname === "/blog" ? "on" : undefined}>المدونة</Link>
          <Link href="/pricing" className={pathname === "/pricing" ? "on" : undefined}>الأسعار</Link>
          <Link href="/contact" className={pathname === "/contact" ? "on" : undefined}>تواصل معنا</Link>
        </nav>
        <div className="desktop-actions">
          <button className="lang-brown" onClick={switchLang} aria-label="Switch language / تبديل اللغة">
            {en ? "AR" : "EN"}
          </button>
          {state.user ? (
            <Link className="btn ghost small" href={`/dashboard/${state.user.role}`}>لوحة التحكم</Link>
          ) : (
            <Link className="btn ghost small" href="/login">تسجيل الدخول</Link>
          )}
        </div>
        <button className="burger-btn" onClick={() => setOpen(true)}
          aria-label="القائمة" aria-expanded={open} aria-haspopup="true">
          <Icon name="menu" size={24} />
        </button>
      </div>

      {open && <div className="drawer-overlay" onClick={close} aria-hidden="true" />}
      <aside className={`drawer${open ? " open" : ""}`} aria-hidden={!open}
        aria-label="قائمة التنقل">
        <div className="drawer-head">
          <Logo size={34} />
          <button className="drawer-close" onClick={close} aria-label="إغلاق القائمة">
            <Icon name="x" size={20} />
          </button>
        </div>

        <div className="drawer-welcome">
          {state.user ? (
            <>
              <p className="drawer-welcome-title">أهلًا بك، {state.user.name}</p>
              <Link className="drawer-btn outline" href={`/dashboard/${state.user.role}`} onClick={close}>
                لوحة التحكم
              </Link>
              <button className="drawer-btn orange" onClick={() => { close(); logout(); }}>
                <Icon name="logout" size={16} /> تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <p className="drawer-welcome-title">أهلًا بك في Arabic Light Academy</p>
              <Link className="drawer-btn outline" href="/login" onClick={close}>تسجيل الدخول</Link>
              <Link className="drawer-btn orange" href="/register" onClick={close}>إنشاء حساب جديد</Link>
            </>
          )}
        </div>

        <p className="drawer-section">تصفح الموقع</p>
        <nav className="drawer-nav" aria-label="التنقل الرئيسي">
          {NAV.map(([label, href]) => (
            <Link key={href + label} href={href} onClick={close}
              className={pathname === href ? "on" : undefined}>{label}</Link>
          ))}
        </nav>

        <div className="drawer-foot">
          <button className="drawer-lang" onClick={switchLang}
            aria-label="Switch language / تبديل اللغة">
            <Icon name="globe" size={16} />{en ? "AR" : "EN"}
          </button>
        </div>
      </aside>
    </header>
  );
}

/* ================= footer ================= */
const SOCIAL: [string, string, React.ReactNode][] = [
  ["فيسبوك", "https://facebook.com", <path key="f" d="M15.5 3.5H14a4 4 0 0 0-4 4v2.5H7.5v3.5H10v7h3.8v-7h2.9l.5-3.5h-3.4V7.7c0-.6.4-1 1-1h1.7Z" fill="currentColor" stroke="none" />],
  ["إنستغرام", "https://instagram.com", <g key="i"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></g>],
  ["يوتيوب", "https://youtube.com", <g key="y"><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10.5 9.3 5 2.7-5 2.7Z" fill="currentColor" stroke="none" /></g>],
  ["تيك توك", "https://tiktok.com", <path key="t" d="M16.6 3c.4 2.2 1.8 3.6 4.1 3.9v3.1c-1.6 0-3-.5-4.1-1.3v6.1a5.9 5.9 0 1 1-5.9-5.9c.3 0 .7 0 1 .1v3.2a2.8 2.8 0 1 0 1.9 2.6V3Z" fill="currentColor" stroke="none" />],
];
const FOOT_COL_1: [string, string][] = [
  ["الرئيسية", "/"], ["من نحن", "/about"], ["الدورات", "/courses"],
  ["الأسعار", "/pricing"], ["المدونة", "/blog"], ["الأسئلة الشائعة", "/faq"],
  ["الجلسات المباشرة", "/live"], ["المكتبة", "/books"],
];
const FOOT_COL_2: [string, string][] = [
  ["آراء العملاء", "/testimonials"], ["معرض الصور", "/gallery"],
  ["تواصل معنا", "/contact"], ["سياسة الخصوصية", "/privacy"],
  ["الشروط والأحكام", "/terms"],
];

export function Footer() {
  return (
    <footer>
      <div className="wrap footer-main">
        <div className="footer-brand">
          <Logo light size={52} />
          <div style={{color:"#fff",fontWeight:900,fontSize:19}} dir="ltr">Arabic Light Academy</div>
          <div className="social-row">
            {SOCIAL.map(([label, href, glyph]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyph}</svg>
              </a>
            ))}
          </div>
        </div>
        <nav className="footer-links" aria-label="روابط الموقع">
          <div className="footer-col">
            {FOOT_COL_1.map(([label, href]) => <Link key={href + label} href={href}>{label}</Link>)}
          </div>
          <div className="footer-col">
            {FOOT_COL_2.map(([label, href]) => <Link key={href + label} href={href}>{label}</Link>)}
          </div>
        </nav>
      </div>
      <div className="footer-strip">
        <div className="wrap">© 2026 Arabic Light Academy. جميع الحقوق محفوظة</div>
      </div>
    </footer>
  );
}

/* ================= floating buttons (public pages) ================= */
function FloatButtons() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <a className="wa-float" href="https://wa.me/201098171277" target="_blank" rel="noreferrer"
        aria-label="تواصل عبر واتساب" title="واتساب">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.07.8.82-2.99-.19-.31a8.08 8.08 0 0 1-1.24-4.31c0-4.47 3.64-8.11 8.12-8.11 4.47 0 8.11 3.64 8.11 8.11 0 4.48-3.64 8.12-8.12 8.12Zm4.45-6.08c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.25-.63.79-.77.95-.14.16-.28.18-.53.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.44-1.35-1.69-.14-.24-.02-.37.11-.5.11-.11.24-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.31-.02-.43-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.65.31-.22.24-.85.83-.85 2.03 0 1.2.87 2.36 1 2.52.12.16 1.71 2.62 4.15 3.67.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.47-.28Z" />
        </svg>
      </a>
      <button className={`to-top${showTop ? " show" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="العودة إلى الأعلى" title="العودة إلى الأعلى">
        <Icon name="chevup" size={20} />
      </button>
    </>
  );
}

/* ================= chrome: hide header/footer on auth pages ================= */
const BARE_ROUTES = ["/login", "/register", "/forgot", "/demo", "/meeting"];
export function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const bare = BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  if (bare) return <main>{children}</main>;
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <FloatButtons />
    </>
  );
}

/* ================= course card ================= */
export function CourseCard({ c }: { c: any }) {
  const [imgOk, setImgOk] = useState(true);
  const img = c.img || c.image;
  const currency = c.currency || "USD";
  const price = Number(c.price || 0).toFixed(2);
  const duration = c.durationLabel || (c.hours != null ? `${c.hours} ساعة` : null);
  const desc = c.descEn || c.desc;
  return (
    <article className="card course-card">
      <Link href={`/courses/${c.id}`} className="course-thumb" aria-label={c.titleEn || c.title}>
        {img && imgOk ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={c.titleEn || c.title || ""} loading="lazy"
            onError={() => setImgOk(false)} />
        ) : (
          <span className="course-thumb-fallback"
            style={{ background: `linear-gradient(135deg, ${c.color || "#5b3a29"}, #3a2013)` }} />
        )}
        {c.featured && <span className="featured-badge">مميز</span>}
      </Link>

      <div className="course-body">
        <h3 className="course-title-en">
          <Link href={`/courses/${c.id}`}>{c.titleEn || c.title}</Link>
        </h3>
        {desc && <p className="course-desc">{desc}</p>}
        <div className="course-facts">
          {duration && (
            <span className="fact"><Icon name="clock" size={15} /><span dir="ltr">{duration}</span></span>
          )}
          {c.lessonsCount != null && (
            <span className="fact"><Icon name="play" size={15} />{c.lessonsCount} درسًا</span>
          )}
          {c.level && (
            <span className="fact"><Icon name="chart" size={15} />{c.level}</span>
          )}
        </div>
        <p className="course-inst">
          <span className="avatar"><Icon name="cap" size={16} /></span>
          <span dir="ltr">{inst(c.instructor).name}</span>
        </p>
        <div className="course-foot">
          <span className="price" dir="ltr">{`${price} ${currency}`}</span>
          <Link className="btn ghost small" href={`/courses/${c.id}`}>عرض الدورة</Link>
        </div>
      </div>
    </article>
  );
}

/* ================= stats & bars ================= */
const EMOJI_ICON: Record<string, string> = {
  "👥": "users", "📚": "book", "🎓": "cap", "💰": "wallet", "💵": "wallet",
  "⭐": "star", "🏆": "award", "🏅": "award", "📝": "pen", "✍️": "pen",
  "❤️": "heart", "✅": "check", "⏸️": "pause", "🆕": "spark", "🎨": "layers",
  "📅": "calendar", "📊": "chart", "📈": "chart", "❓": "doc", "🗂️": "layers",
  "🔁": "refresh", "🎯": "target", "🏦": "wallet", "⏳": "clock", "🔥": "flame",
  "🟢": "check", "📥": "inbox",
};
export function Stats({ items }: { items: any[] }) {
  return (
    <div className="grid g4">
      {items.map(([icon, label, val]: any) => (
        <div className="card stat-card" key={label}>
          <span className="sic">
            {typeof icon === "string" ? <Icon name={EMOJI_ICON[icon] || "book"} /> : icon}
          </span>
          <span>
            <span className="stat" style={{ display: "block" }}>{val}</span>
            <span className="stat-label">{label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function Bars({ data }: { data: [string, number][] }) {
  const max = Math.max(...data.map((d) => d[1]), 1);
  return (
    <div>
      {data.map(([k, v]) => (
        <div key={k} style={{ margin: "12px 0" }}>
          <div className="row between" style={{ fontSize: 14 }}>
            <span>{k}</span>
            <b>{v.toLocaleString("ar-EG")}</b>
          </div>
          <div className="bar" style={{ marginTop: 5 }}>
            <i style={{ width: (v / max * 100) + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ================= auth split panel ================= */
export function AuthPanel() {
  return (
    <aside className="auth-panel" aria-hidden="true">
      <img className="panel-photo" src="/images/teacher.jpg" alt="" />
      <div>
        <LogoMark size={64} light />
        <h2 style={{ color: "#fff", fontSize: 32, margin: "14px 0 8px" }}>Arabic Light Academy</h2>
        <p style={{ color: "#F3E2C7", lineHeight: 1.95, margin: 0, maxWidth: 440 }}>
          تابع دروسك وحصصك المباشرة وتقدمك في العربية والقرآن والتجويد من لوحة واحدة.
        </p>
      </div>
      <div className="dash-mock">
        <div className="row between" style={{ marginBottom: 14 }}>
          <b style={{ color: "#4A2A18" }}>لوحة الطالب</b>
          <span className="badge amber">المستوى الأول</span>
        </div>
        {[["العربية بين يديك — المستوى الأول", 68], ["التجويد — المستوى الأول", 42], ["حصص مباشرة هذا الأسبوع", 80]].map(([t, v]: any) => (
          <div key={t} style={{ margin: "12px 0" }}>
            <div className="row between" style={{ fontSize: 13.5, fontWeight: 700 }}>
              <span>{t}</span><span dir="ltr">{v}%</span>
            </div>
            <div className="bar" style={{ marginTop: 5 }}><i style={{ width: v + "%" }} /></div>
          </div>
        ))}
        <div className="row" style={{ gap: 18, marginTop: 16, fontSize: 13.5, fontWeight: 800, color: "#4A2A18" }}>
          <span>+12,000 طالب</span>
          <span>حصص مباشرة يوميًا</span>
          <span>شهادات إتمام</span>
        </div>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <span className="badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff", border: "1px solid rgba(255,255,255,.35)" }}>
          دخول آمن
        </span>
        <span className="badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff", border: "1px solid rgba(255,255,255,.35)" }}>
          شهادات معتمدة
        </span>
      </div>
    </aside>
  );
}

export function GoogleButton() {
  return (
    <button type="button" className="google-btn" aria-label="تسجيل الدخول باستخدام Google">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8Z"/>
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.3C3.3 21.3 7.3 24 12 24Z"/>
        <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.7C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l3.9-2.9Z"/>
        <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l3.9 2.9c.9-2.8 3.6-4.9 6.8-4.9Z"/>
      </svg>
      تسجيل الدخول باستخدام Google
    </button>
  );
}
