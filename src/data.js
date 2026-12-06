import SITE from "./content/site.json";
import WORK from "./content/work.json";
import POSTS from "./content/posts.json";
import TOPICS from "./content/topics.json";
import APPS from "./content/apps.json";

export { SITE, WORK, POSTS, TOPICS, APPS };

/* The site can live at a domain root ("/") or under a sub-path such as
   "/Portfolio/" on GitHub Pages. BASE comes from Vite's `base` setting. */
export const BASE = import.meta.env.BASE_URL || "/";
export const withBase = (p) => (typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? BASE + p.slice(1) : p);
export function stripBase(pathname) {
  if (BASE !== "/" && pathname.startsWith(BASE)) return "/" + pathname.slice(BASE.length);
  if (BASE !== "/" && pathname === BASE.slice(0, -1)) return "/";
  return pathname;
}
const ORIGIN = (import.meta.env.VITE_SITE_ORIGIN || SITE.site_url).replace(/\/$/, "");
export const URL_BASE = ORIGIN + BASE.replace(/\/$/, "");

export const NAV = [
  ["/work/", "Work"],
  ["/services/", "Services"],
  ["/about/", "About"],
  ["/contact/", "Contact"],
];

export const ROUTES = [
  "/", "/hire/", "/work/", "/services/", "/apps/", "/about/", "/contact/", "/thanks/",
  ...TOPICS.map((t) => `/services/${t.slug}/`),
  ...WORK.map((w) => `/work/${w.slug}/`),
  "/notes/",
  ...POSTS.map((p) => `/notes/${p.slug}/`),
];

export function normalise(path) {
  if (!path) return "/";
  path = path.split(/[?#]/)[0];
  if (path.endsWith("/index.html")) path = path.slice(0, -10);
  if (!path.endsWith("/") && !path.includes(".")) path += "/";
  return path;
}

export function findCase(path) {
  const m = /^\/work\/([^/]+)\/$/.exec(path);
  return m ? WORK.find((w) => w.slug === m[1]) || null : null;
}

export function findTopic(path) {
  const m = /^\/services\/([^/]+)\/$/.exec(path);
  return m ? TOPICS.find((t) => t.slug === m[1]) || null : null;
}

export function findPost(path) {
  const m = /^\/notes\/([^/]+)\/$/.exec(path);
  return m ? POSTS.find((p) => p.slug === m[1]) || null : null;
}

export function isKnown(path) {
  return ROUTES.includes(normalise(path));
}

/* ---------- structured data ---------- */

const PERSON = {
  "@type": "Person",
  "@id": `${URL_BASE}/#person`,
  name: SITE.name,
  alternateName: SITE.alternate_names,
  jobTitle: SITE.role,
  description: SITE.home_description,
  url: `${URL_BASE}/`,
  image: `${URL_BASE}/img/portrait-card-hero.jpg`,
  email: `mailto:${SITE.email}`,
  sameAs: [SITE.linkedin, SITE.github],
  homeLocation: { "@type": "Place", name: "GCC, Middle East" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Anna University" },
  knowsLanguage: ["en", "ta"],
  hasOccupation: SITE.target_roles.map((r) => ({
    "@type": "Occupation",
    name: r,
    occupationLocation: [{ "@type": "Place", name: "GCC and Middle East" }, ...["United Arab Emirates", "Qatar", "Singapore", "India"].map((c) => ({ "@type": "Country", name: c }))],
    skills: "Digital transformation, business process automation, workflow automation, SharePoint Online, SPFx, Power Apps, Power Automate, Microsoft 365, Azure Functions, Microsoft Entra ID, Conditional Access",
  })),
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    name: "PL-900: Microsoft Power Platform Fundamentals",
    credentialCategory: "certification",
  },
  knowsAbout: [
    "Digital transformation", "Business process automation", "Workflow automation", "Low-code development", "Document management",
    "SharePoint Online", "Microsoft 365", "Power Apps", "Power Automate", "SharePoint Framework (SPFx)",
    "InfoPath modernisation", "Google Workspace to Microsoft 365 migration", "Microsoft Entra ID",
    "Conditional Access", "Data loss prevention", "Azure Functions", "Dynamics 365 Finance & Operations integration", "Microsoft Copilot",
    "IT consulting", "Power Platform governance", "Dataverse", "Power BI", "Copilot Studio", "SharePoint intranets", "SharePoint migration",
    "Microsoft 365 Copilot readiness", "Process improvement", "Systems integration",
  ],
};

const SERVICE = {
  "@type": "ProfessionalService",
  "@id": `${URL_BASE}/#service`,
  name: `${SITE.name} — freelance SharePoint & Microsoft 365 consulting`,
  description: "Freelance SharePoint development, Microsoft 365 consulting and business process automation: SPFx, Power Apps, Power Automate, migrations, InfoPath retirement and tenant security.",
  serviceType: ["Freelance SharePoint development", "Microsoft 365 consulting", "Power Platform development", "Business process automation", "Workflow automation", "Digital transformation consulting",
    "SharePoint consulting", "Power Platform consulting", "IT consulting", "Microsoft 365 Copilot readiness", "SharePoint migration"],
  hasOfferCatalog: {
    "@type": "OfferCatalog", name: "Consulting services",
    itemListElement: TOPICS.map((t) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: t.title, url: `${URL_BASE}/services/${t.slug}/` } })),
  },
  url: `${URL_BASE}/services/`,
  image: `${URL_BASE}/og.png`,
  founder: { "@id": `${URL_BASE}/#person` },
  areaServed: "Worldwide",
  priceRange: "$35+/hour",
  email: SITE.email,
  makesOffer: SITE.offers.map((o) => ({
    "@type": "Offer",
    name: o.name,
    description: o.text,
    ...(o.price === "$35" ? { price: "35", priceCurrency: "USD" } : {}),
  })),
};

const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([p, n], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: `${URL_BASE}${p}` })),
});

/* ---------- per-page metadata ---------- */

/* Search engines cut titles at about 70 characters and descriptions at about
   160. Add the name only when the title still fits, and trim a description
   at a word boundary as a safety net (pages normally set a short one). */
const TITLE_MAX = 70, DESC_MAX = 160;
const titled = (t) => (`${t} — ${SITE.name}`.length <= TITLE_MAX ? `${t} — ${SITE.name}` : t);
export function clipDesc(s) {
  s = String(s).trim();
  if (s.length <= DESC_MAX) return s;
  const cut = s.slice(0, DESC_MAX - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "") + "…";
}

export function meta(rawPath) {
  const m = pageMeta(rawPath);
  return { ...m, description: clipDesc(m.description) };
}

function pageMeta(rawPath) {
  const path = normalise(rawPath);
  const c = findCase(path);
  const base = { path, ogType: "website", noindex: false, schema: [] };

  if (path === "/")
    return { ...base, title: SITE.home_title, description: SITE.home_description,
      schema: [SERVICE, { "@type": "WebSite", url: `${URL_BASE}/`, name: SITE.name }] };
  const post = findPost(path);
  if (path === "/notes/")
    return { ...base, title: `SharePoint & Microsoft 365 notes — ${SITE.name}`,
      description: "Short, practical notes on SharePoint, SPFx, Power Platform, PnP PowerShell and Microsoft 365 governance from a working Microsoft 365 architect.",
      schema: [crumbs([["/", "Home"], ["/notes/", "Notes"]])] };
  if (post)
    return { ...base, ogType: "article", title: titled(post.title), description: post.description || post.summary,
      schema: [crumbs([["/", "Home"], ["/notes/", "Notes"], [path, post.title]]), {
        "@type": "BlogPosting", headline: post.title, description: post.summary, datePublished: post.date,
        author: { "@id": `${URL_BASE}/#person` }, mainEntityOfPage: `${URL_BASE}${path}`, keywords: post.tags.join(", "),
      }] };
  if (path === "/hire/")
    return { ...base, ogType: "profile", title: `Hire ${SITE.name} — SharePoint, Microsoft 365, Power Platform`,
      description: "SharePoint Developer and Microsoft 365 Architect, 5 years in SPFx, Power Platform and Azure. GCC-based, transferable visa. Open to the Middle East and Asia. CV download.",
      schema: [crumbs([["/", "Home"], ["/hire/", "For recruiters"]]), { "@type": "ProfilePage", mainEntity: { "@id": `${URL_BASE}/#person` } }] };
  if (path === "/work/")
    return { ...base, title: `SharePoint & Microsoft 365 case studies — ${SITE.name}`,
      description: "What was failing and how it was fixed: a contract platform on SPFx and Azure, InfoPath retirement, a 45,000-document migration and SharePoint security.",
      schema: [crumbs([["/", "Home"], ["/work/", "Work"]]), {
        "@type": "ItemList",
        itemListElement: WORK.map((w, i) => ({ "@type": "ListItem", position: i + 1, url: `${URL_BASE}/work/${w.slug}/`, name: w.title })),
      }] };
  if (c)
    return { ...base, ogType: "article", title: titled(c.title), description: c.meta_description || c.summary,
      schema: [crumbs([["/", "Home"], ["/work/", "Work"], [path, c.title]]), {
        "@type": "Article", headline: c.title, description: c.summary, author: { "@id": `${URL_BASE}/#person` },
        image: `${URL_BASE}/og.png`, mainEntityOfPage: `${URL_BASE}${path}`, about: c.stack,
      }] };
  const topic = findTopic(path);
  if (topic)
    return { ...base, title: titled(topic.meta_title), description: topic.meta_description,
      schema: [crumbs([["/", "Home"], ["/services/", "Services"], [path, topic.name]]), {
        "@type": "Service", name: topic.title, serviceType: topic.name, alternateName: topic.also, description: topic.meta_description,
        provider: { "@id": `${URL_BASE}/#person` }, areaServed: topic.area_served || "Worldwide", url: `${URL_BASE}${path}`,
      }, {
        "@type": "FAQPage",
        mainEntity: topic.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }] };
  if (path === "/services/")
    return { ...base, title: `Freelance SharePoint developer & consultant — ${SITE.name}`,
      description: "Hire a freelance SharePoint developer and Microsoft 365 consultant: SPFx, Power Apps, migrations and InfoPath rescues. Remote, worldwide, from $35/hour.",
      schema: [SERVICE, crumbs([["/", "Home"], ["/services/", "Services"]])] };
  if (path === "/apps/")
    return { ...base, title: "SharePoint apps: invoice management & shipment tracking",
      description: "SPFx web parts for SharePoint Online: invoice management and supply chain tracking. See them on demo data, then have them installed and adapted for your team.",
      schema: [crumbs([["/", "Home"], ["/apps/", "SharePoint apps"]]), ...APPS.apps.map((a) => ({
        "@type": "SoftwareApplication",
        name: a.name,
        description: a.summary,
        applicationCategory: "BusinessApplication",
        operatingSystem: "SharePoint Online",
        image: `${URL_BASE}/img/apps/${a.slug}.webp`,
        author: { "@id": `${URL_BASE}/#person` },
      }))] };
  if (path === "/about/")
    return { ...base, ogType: "profile", title: `About — ${SITE.name}, Microsoft 365 consultant`,
      description: `${SITE.name}: Microsoft 365 and SharePoint architect for a multi-company group in the GCC, with Big Four experience. Open to roles across the Middle East and Asia.`,
      schema: [crumbs([["/", "Home"], ["/about/", "About"]]), { "@type": "ProfilePage", mainEntity: { "@id": `${URL_BASE}/#person` } }] };
  if (path === "/contact/")
    return { ...base, title: `Contact ${SITE.name} — SharePoint consultant`,
      description: "Contact Mohamed Shafeek for SharePoint, Power Apps and Microsoft 365 consulting, projects, or roles abroad.",
      schema: [crumbs([["/", "Home"], ["/contact/", "Contact"]]), { "@type": "ContactPage", url: `${URL_BASE}/contact/` }] };
  if (path === "/thanks/")
    return { ...base, noindex: true, title: `Thanks — ${SITE.name}`, description: "Thanks. Your message to Mohamed Shafeek has been sent." };
  return { ...base, path: "/404.html", noindex: true, title: `Page not found — ${SITE.name}`, description: "This page doesn't exist. Go to the home page, case studies or notes." };
}

export function jsonLd(m) {
  return { "@context": "https://schema.org", "@graph": [PERSON, ...m.schema] };
}
