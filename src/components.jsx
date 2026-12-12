import { Component, useEffect, useRef, useState } from "react";
import { Link, useRouter } from "./router.jsx";
import { SITE, withBase } from "./data.js";
import { trackEvent } from "./analytics.js";

/* ---------- icons (16px line icons, no icon font) ---------- */
const PATHS = {
  overview: "M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5v4.5H9zM2.5 9h4.5v4.5H2.5zM9 9h4.5v4.5H9z",
  work: "M3 2.5h7l3 3v8H3zM10 2.5v3h3M5.5 8.5h5M5.5 11h5",
  services: "M2.5 5.5h11v8h-11zM6 5.5V3.5h4v2M2.5 9h11",
  about: "M8 8a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 8 8zM3 13.5c.6-2.4 2.6-3.5 5-3.5s4.4 1.1 5 3.5",
  writing: "M10.5 2.5l3 3-7.5 7.5H3v-3zM9 4l3 3",
  contact: "M2.5 3.5h11v9h-11zM2.5 4l5.5 4.5L13.5 4",
  hire: "M2.5 4h11v9h-11zM5.5 7a1.25 1.25 0 1 0 0-.01M4 11c.3-1 1-1.5 1.5-1.5S6.7 10 7 11M9 7h3M9 9.5h3",
  linkedin: "M3 6v7M3 3.2v.1M6.5 13V6M6.5 9c0-1.8 1-3 2.6-3S11.5 7.2 11.5 9v4",
  external: "M6 3.5H3.5v9h9V10M9 3h4v4M13 3L7.5 8.5",
  chat: "M8 2.5a5.5 5.5 0 0 1 0 11c-.9 0-1.8-.2-2.6-.6L2.5 13.5l.6-2.9A5.5 5.5 0 0 1 8 2.5zM5.5 8h.01M8 8h.01M10.5 8h.01",
  arrow: "M3.5 8h9M9 4.5L12.5 8 9 11.5",
};
export function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}

const MAIN_NAV = [
  ["/", "Overview", "overview"],
  ["/hire/", "For recruiters", "hire"],
  ["/work/", "Case studies", "work"],
  ["/services/", "Services", "services"],
  ["/about/", "About", "about"],
  ["/contact/", "Contact", "contact"],
];

function isActive(path, href) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

/* Local time — placeholder on the server, filled in on the client. */
export function Clock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const f = () => {
      try {
        setT(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: SITE.timezone }).format(new Date()));
      } catch { /* keep placeholder */ }
    };
    f();
    const id = setInterval(f, 30000);
    return () => clearInterval(id);
  }, []);
  return <span className="mono">{t}</span>;
}

/* ---------- Wakil Group signet and founder card ---------- */
const BEZEL = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2, x = 50 + 36.5 * Math.cos(a), y = 50 + 36.5 * Math.sin(a);
  return { x: +(x - 1.6).toFixed(2), y: +(y - 1.6).toFixed(2), r: +((a * 180) / Math.PI + 45).toFixed(1), cx: +x.toFixed(2), cy: +y.toFixed(2) };
});
export function Signet({ gem = "#e9a46a" }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" />
      {BEZEL.map((b) => <rect key={b.r} x={b.x} y={b.y} width="3.2" height="3.2" transform={`rotate(${b.r} ${b.cx} ${b.cy})`} fill="currentColor" />)}
      <path d="M25.5 37 L36.5 69 L50 47.5 L63.5 69 L74.5 37" fill="none" stroke="currentColor" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 27 L54.5 33.5 L50 40 L45.5 33.5 Z" fill={gem} />
    </svg>
  );
}

export function FounderCard() {
  return (
    <section className="founderCard" aria-label="Founder of Wakil Group">
      <Signet />
      <div>
        <p className="eyebrow">Founder</p>
        <h2>Wakil Group <span className="ar" lang="ar">مجموعة وكيل</span></h2>
        <p>I founded Wakil Group: Microsoft 365 and AI solutions for organisations, built to be trusted. Wakil (وكيل) is the one you entrust to act for you.</p>
      </div>
      <a className="button" href="https://www.wakilgroup.com/" rel="noopener">Visit wakilgroup.com</a>
    </section>
  );
}

export function Nav() {
  const { path } = useRouter();
  return (
    <nav className="nav" aria-label="Main">
      <Link className="brand" href="/" aria-label={`${SITE.name} — home`}>
        <span className="brandMark signet" aria-hidden="true"><Signet /></span>
        <span className="brandName"><strong>{SITE.name}</strong><span>Founder, Wakil Group</span></span>
      </Link>

      <div className="navGroup">
        <p className="navLabel">Portfolio</p>
        {MAIN_NAV.slice(0, 5).map(([href, label, icon]) => (
          <Link key={href} href={href} title={label}
            className={`navItem${isActive(path, href) ? " navItemActive" : ""}`}
            aria-current={isActive(path, href) ? "page" : undefined}>
            <Icon name={icon} /><span className="navText">{label}</span>
          </Link>
        ))}
        <Link href="/notes/" title="Notes"
          className={`navItem${isActive(path, "/notes/") ? " navItemActive" : ""}`}
          aria-current={isActive(path, "/notes/") ? "page" : undefined}>
          <Icon name="writing" /><span className="navText">Notes</span>
        </Link>
      </div>

      <div className="navGroup">
        <p className="navLabel">Get in touch</p>
        <Link href="/contact/" title="Contact"
          className={`navItem${isActive(path, "/contact/") ? " navItemActive" : ""}`}
          aria-current={isActive(path, "/contact/") ? "page" : undefined}>
          <Icon name="contact" /><span className="navText">Contact</span>
        </Link>
        <a className="navItem" href={SITE.linkedin} rel="me noopener" target="_blank" title="LinkedIn (opens in a new tab)">
          <Icon name="linkedin" /><span className="navText">LinkedIn</span><span className="navHint"><Icon name="external" size={12} /></span>
        </a>
      </div>

      <div className="navSpacer" />
      <div className="navFoot">
        <span className="statusPill statusPillDark">Available</span>
        <p>Consulting, projects and roles abroad. <Clock /> GCC time.</p>
      </div>
    </nav>
  );
}

export function TabBar() {
  const { path } = useRouter();
  return (
    <nav className="tabbar" aria-label="Main">
      {MAIN_NAV.map(([href, label, icon]) => (
        <Link key={href} href={href} className={isActive(path, href) ? "navItemActive" : undefined}
          aria-current={isActive(path, href) ? "page" : undefined}>
          <Icon name={icon} size={18} /><span>{{ "Case studies": "Work", "For recruiters": "Hire" }[label] || label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Header({ title, crumb, primary = true }) {
  const { loading } = useRouter();
  return (
    <header className="header">
      <div className="headerTitle">
        {crumb && <span className="crumb">{crumb[0] ? <Link href={crumb[0]}>{crumb[1]}</Link> : crumb[1]} /</span>}
        <strong>{title}</strong>
      </div>
      <div className="headerActions printHide">
        <a className="button buttonGhost" href={`mailto:${SITE.email}`}>Email</a>
        {primary && <Link className="button buttonPrimary" href="/contact/?topic=Microsoft%20365%20review%20call">Book a call</Link>}
      </div>
      <div className="progressTrack" aria-hidden="true"><div className={`progressFill${loading ? " isOn" : ""}`} /></div>
    </header>
  );
}

export function StatusBar() {
  return (
    <footer className="statusBar">
      <span>© {new Date().getFullYear()} {SITE.name}</span>
      <span>{SITE.location} · <Clock /> local time</span>
      <span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></span>
      <span>No cookies · anonymous visit counts only</span>
    </footer>
  );
}

export function Portrait({ eager = false }) {
  return (
    <picture className="portrait">
      <source type="image/webp" srcSet={withBase("/img/portrait-card-320.webp")} />
      <img src={withBase("/img/portrait-card-hero.jpg")} width="96" height="96" alt={`Portrait of ${SITE.name}`}
        decoding="async" loading={eager ? "eager" : "lazy"} />
    </picture>
  );
}

export function StatusPill({ status }) {
  const done = /complete/i.test(status);
  return <span className={`statusPill${done ? "" : " statusPillWarn"}`}>{done ? "Completed" : "In rollout"}</span>;
}

/* If a page throws, show a working fallback instead of a blank screen. */
export class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="content"><div className="card empty" role="alert">
        <h1 className="emptyTitle">This page hit an error.</h1>
        <p className="emptyBody">Reloading usually fixes it. The rest of the site still works.</p>
        <div className="introActions">
          <a className="button buttonPrimary" href={typeof location !== "undefined" ? location.pathname : withBase("/")}>Reload</a>
          <a className="button buttonGhost" href={withBase("/")}>Overview</a>
        </div>
      </div></div>
    );
  }
}

/* ---------- floating WhatsApp button (all pages) ----------
   Logo path: Simple Icons (CC0), https://simpleicons.org/?q=whatsapp */
const WA_LOGO = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
const WA_TEXT = "Hi Mohamed, I found your portfolio and would like to talk about ";

export function WhatsAppFab() {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector("a")?.focus();
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const onDown = (e) => { if (!panel.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);
  if (!SITE.whatsapp?.length) return null;
  return (
    <div className="waFab">
      {open && (
        <div className="waPanel" id="wa-panel" role="dialog" aria-modal="false" aria-labelledby="wa-title" ref={panel}>
          <div className="waPanelHead">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d={WA_LOGO} /></svg>
            <p id="wa-title">Chat on WhatsApp</p>
            <button type="button" className="waClose" aria-label="Close" onClick={() => { setOpen(false); btn.current?.focus(); }}>×</button>
          </div>
          <p className="waNote">Messages only, please. Choose a number and your message opens in WhatsApp.</p>
          <ul className="waList">
            {SITE.whatsapp.map(([where, num, shown]) => (
              <li key={num}>
                <a href={`https://wa.me/${num}?text=${encodeURIComponent(WA_TEXT)}`} target="_blank" rel="noopener noreferrer"
                  aria-label={`Message on WhatsApp, ${where} number ${shown}`}
                  onClick={() => { trackEvent(`whatsapp-fab:${where}`); setOpen(false); }}>
                  <span><span className="waTag">{where}</span><span className="waNum">{shown}</span></span>
                  <Icon name="arrow" size={14} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" ref={btn} className="waButton" aria-label={open ? "Close WhatsApp options" : "Chat on WhatsApp"}
        aria-expanded={open} aria-controls="wa-panel" aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d={WA_LOGO} /></svg>
      </button>
    </div>
  );
}
