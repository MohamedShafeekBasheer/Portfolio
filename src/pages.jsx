import { useEffect, useState } from "react";
import { Link, useRouter } from "./router.jsx";
import { POSTS, SITE, TOPICS as AREAS, WORK, findCase, findPost, findTopic, withBase } from "./data.js";
import { getCachedNote, loadNote } from "./notes.js";
import { trackEvent } from "./analytics.js";
import { FounderCard, Header, Icon, Portrait, StatusPill } from "./components.jsx";

function Page({ title, crumb, primary, children }) {
  return (
    <>
      <Header title={title} crumb={crumb} primary={primary} />
      <div className="content">{children}</div>
    </>
  );
}

/* ---------------------------------------------------------------- shared blocks */

function CaseTable({ items }) {
  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr><th scope="col">Ref</th><th scope="col">Engagement</th><th scope="col" className="hideMd">Area</th><th scope="col" className="hideSm">Platform</th><th scope="col">Status</th></tr>
        </thead>
        <tbody>
          {items.map((w) => (
            <tr key={w.slug}>
              <td className="cellRef">{w.ref}</td>
              <td className="wrap"><Link href={`/work/${w.slug}/`}>{w.title}</Link></td>
              <td className="cellMuted hideMd">{w.kind}</td>
              <td className="cellMuted hideSm">{w.stack.slice(0, 3).join(", ")}</td>
              <td><StatusPill status={w.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExperienceTable() {
  return (
    <div className="tableWrap">
      <table className="table">
        <thead><tr><th scope="col">Period</th><th scope="col">Role</th><th scope="col">Organisation</th><th scope="col" className="hideMd">Focus</th></tr></thead>
        <tbody>
          {SITE.timeline.map(([when, role, org, text]) => (
            <tr key={when + org}>
              <td className="cellRef">{when}</td>
              <td><strong>{role}</strong></td>
              <td className="cellMuted">{org}</td>
              <td className="wrap cellMuted hideMd">{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Offers() {
  return (
    <div className="offerGrid">
      {SITE.offers.map((o) => (
        <article className="card offer" key={o.name}>
          <p className="cardLabel">{o.unit}</p>
          <h3>{o.name}</h3>
          <p className="price">{o.price}{o.price === "$35" && <span>/ hour</span>}</p>
          <p className="offerText">{o.text}</p>
          <Link className="button buttonGhost" href={`/contact/?topic=${encodeURIComponent(o.subject)}`}>{o.cta}</Link>
        </article>
      ))}
    </div>
  );
}

// Adds a "Verify on Microsoft Learn" link after the certification row's text.
function withVerify(items) {
  const c = SITE.certification;
  return items.map(([k, v]) => (k === "Microsoft Learn" && SITE.microsoft_learn
    ? [k, <>{v}. <a className="textLink" href={SITE.microsoft_learn} rel="noopener" target="_blank">See profile</a></>]
    : k === "Certification" && c?.url
    ? [k, <>{v} <a className="textLink" href={c.url} rel="noopener" target="_blank">Verify on Microsoft Learn</a></>]
    : [k, v]));
}

function Defs({ items }) {
  return (
    <dl className="defs">
      {items.map(([t, d]) => [<dt key={t + "t"}>{t}</dt>, <dd key={t + "d"}>{d}</dd>])}
    </dl>
  );
}

/* ---------------------------------------------------------------- overview */

function Home() {
  return (
    <Page title="Overview">
      <section className="intro dusk">
        <Portrait eager />
        <div>
          {/* The name is the page's main heading (for search), styled as the small label above the headline. */}
          <h1 className="eyebrow introName">{SITE.name} · {SITE.role} · Founder, Wakil Group</h1>
          <p className="introHeadline">{SITE.headline}</p>
          <p className="lede">{SITE.intro[0]}</p>
          <div className="introActions">
            <Link className="button buttonGhost" href="/hire/">For recruiters &amp; CV</Link>
            <Link className="button buttonGhost" href="/work/">Read the case studies</Link>
            <Link className="button buttonGhost" href="/services/">Consulting &amp; rates</Link>
          </div>
          <p className="openTo"><strong>Open to:</strong> {SITE.target_roles.slice(0, 5).join(" · ")} — in the GCC and Middle East, Singapore, India or remote. Transferable residence visa.</p>
        </div>
      </section>

      <FounderCard />

      <section aria-label="Key figures" className="cardGrid">
        {SITE.numbers.map(([label, n, meta]) => (
          <div className="card" key={label}>
            <p className="cardLabel">{label}</p>
            <p className="cardValue">{n}</p>
            <p className="cardMeta">{meta}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="sectionHead"><h2>Case studies</h2><Link href="/work/">All {WORK.length} →</Link></div>
        <CaseTable items={WORK.slice(0, 5)} />
      </section>

      {POSTS.length > 0 && (
        <section>
          <div className="sectionHead"><h2>Latest notes</h2><Link href="/notes/">All notes →</Link></div>
          <NoteList items={POSTS.slice(0, 3)} />
        </section>
      )}

      <section>
        <div className="sectionHead"><h2>Ways to work together</h2><Link href="/services/">Details →</Link></div>
        <Offers />
      </section>

      <section>
        <div className="sectionHead"><h2>Experience</h2><Link href="/about/">About me →</Link></div>
        <ExperienceTable />
        <p className="muted afterTable">{SITE.availability.remote} {SITE.availability.relocation}</p>
      </section>
    </Page>
  );
}

/* ---------------------------------------------------------------- work */

function Work() {
  return (
    <Page title="Case studies">
      <section>
        <h1>Case studies</h1>
        <p className="lede">Each one is written up as a short report: what was failing in the old system, what I did, and what changed. Select a row to read it.</p>
      </section>
      <CaseTable items={WORK} />
    </Page>
  );
}

function Case({ c }) {
  const i = WORK.indexOf(c);
  const prev = WORK[i - 1];
  const next = WORK[i + 1];
  return (
    <Page title={c.ref} crumb={["/work/", "Case studies"]}>
      <article className="report">
        <header className="reportHead">
          <div className="reportMeta">
            <span className="cellRef">{c.ref}</span>
            <span className="eyebrow">{c.kind}</span>
            <StatusPill status={c.status} />
          </div>
          <h1 className="reportTitle">{c.title}</h1>
          <p className="reportLede">{c.summary}</p>
        </header>
        <dl className="facts">
          <div><dt>Area</dt><dd>{c.kind}</dd></div>
          <div><dt>Platform</dt><dd>{c.stack.slice(0, 4).join(", ")}</dd></div>
          <div><dt>Result</dt><dd>{c.result}</dd></div>
        </dl>

        <section className="reportSection">
          <h2 className="reportHeading">{c.before_title} <span className="count">{c.before.length} findings</span></h2>
          <div>
            {c.before.map((t, n) => (
              <div className="finding" key={t}>
                <span className="findingRef">F-{String(n + 1).padStart(2, "0")}</span>
                <p className="findingTitle">{t}</p>
                <span className="statusPill">Resolved</span>
              </div>
            ))}
          </div>
          {c.situation.length > 0 && <div className="reportBody muted">{c.situation.map((p) => <p key={p}>{p}</p>)}</div>}
        </section>

        <section className="reportSection">
          <h2 className="reportHeading">What I did</h2>
          <ol className="steps">{c.work.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>

        <section className="reportSection">
          <h2 className="reportHeading">Outcome</h2>
          <ul className="outcomes">{c.outcome.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <section className="reportSection">
          <h2 className="reportHeading">Stack</h2>
          <ul className="tags">{c.stack.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <footer className="reportFoot">
          {c.ref} · {SITE.name} · Figures are from the delivery records of the engagement. Client details are kept confidential.
        </footer>
      </article>

      <nav className="pager printHide" aria-label="More case studies">
        {prev ? <Link className="card" href={`/work/${prev.slug}/`}><span className="cardLabel">Previous · {prev.ref}</span><span>{prev.title}</span></Link> : <span />}
        {next ? <Link className="card next" href={`/work/${next.slug}/`}><span className="cardLabel">Next · {next.ref}</span><span>{next.title}</span></Link> : <span />}
      </nav>
    </Page>
  );
}

/* ---------------------------------------------------------------- services */

function Services() {
  return (
    <Page title="Services">
      <section>
        <p className="eyebrow">Services &amp; rates</p>
        <h1>Freelance SharePoint developer &amp; Microsoft 365 consultant</h1>
        <p className="lede">I take on freelance SharePoint, SPFx and Power Platform work directly with companies, remotely and in any time zone. Start with a one-hour call if you're not sure what you need.</p>
      </section>
      <h2 className="srOnly">Ways to work together</h2>
      <Offers />
      {AREAS.length > 0 && (
        <section className="card">
          <h2>Specialist areas</h2>
          <TopicList items={AREAS.filter((t) => t.kind !== "location")} />
        </section>
      )}
      {AREAS.some((t) => t.kind === "location") && (
        <section className="card">
          <h2>Where I work</h2>
          <TopicList items={AREAS.filter((t) => t.kind === "location")} />
          <p className="topicNote">Independent consultant or Microsoft partner? <Link href={GUIDE}>How to choose</Link>.</p>
        </section>
      )}
      <section className="card">
        <h2>What I help with</h2>
        <Defs items={SITE.help_with} />
      </section>
      <section className="card">
        <h2>Toolkit</h2>
        <Defs items={SITE.skills} />
      </section>
      <section className="card">
        <h2>How a first call goes</h2>
        <div className="reportBody">
          <p>Send a few lines about what's going on: what you run on Microsoft 365, what's failing or slow, and any deadline. I'll reply with a time that works across our time zones.</p>
          <p>On the call we go through it together. Afterwards you get a short written summary: what I'd fix first, roughly how long it takes, and whether you need me for it or can do it in-house.</p>
        </div>
      </section>
    </Page>
  );
}

const GUIDE = "/notes/freelance-sharepoint-consultant-or-microsoft-partner/";

function TopicList({ items }) {
  return (
    <ul className="topicLinks">
      {items.map((t) => <li key={t.slug}><Link href={`/services/${t.slug}/`}>{t.kind === "location" ? t.title : t.name}</Link><span>{t.meta_description}</span></li>)}
    </ul>
  );
}

function Topic({ t }) {
  const cases = t.cases.map((s) => WORK.find((w) => w.slug === s)).filter(Boolean);
  const isLocation = t.kind === "location";
  return (
    <Page title={t.name} crumb={["/services/", "Services"]}
      primary={<Link className="button" href={`/contact/?topic=${encodeURIComponent(t.subject)}`}>{t.cta}</Link>}>
      <section>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="lede">{t.lede}</p>
      </section>
      {t.facts && (
        <section className="card">
          <h2>At a glance</h2>
          <Defs items={t.facts} />
        </section>
      )}
      <section className="card">
        <h2>{t.signs_title}</h2>
        <ul className="outcomes signs">{t.signs.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      {isLocation ? (
        <section className="card">
          <h2>Services</h2>
          <TopicList items={AREAS.filter((a) => a.kind !== "location")} />
        </section>
      ) : (
        <section className="card">
          <h2>{t.automate_title || "What I deliver"}</h2>
          <Defs items={t.automate} />
        </section>
      )}
      <section className="card">
        <h2>{t.steps_title || "How a project runs"}</h2>
        <ol className="steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      <section className="card">
        <h2>{t.safety_title}</h2>
        <ul className="outcomes safe">{t.safety.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      {cases.length > 0 && (
        <section>
          <h2>Related case studies</h2>
          <CaseTable items={cases} />
        </section>
      )}
      <section className="card">
        <h2>Common questions</h2>
        <Defs items={t.faq} />
      </section>
      {t.also && (
        <section className="card">
          <h2>Also covers</h2>
          <ul className="tagList">{t.also.map((a) => <li key={a}>{a}</li>)}</ul>
        </section>
      )}
      <section className="card">
        <h2>Start with a call</h2>
        <div className="reportBody">
          <p>Send a few lines about what you need: what happens today, who's involved and what goes wrong. I'll reply with a time that works across our time zones, and after the call you get a short written plan and estimate.</p>
          <p>Not sure whether you need an independent consultant or a Microsoft partner? Read <Link href={GUIDE}>which one fits your project</Link>.</p>
        </div>
        <div className="introActions">
          <Link className="button" href={`/contact/?topic=${encodeURIComponent(t.subject)}`}>{t.cta}</Link>
          <Link className="button buttonGhost" href="/work/">See all case studies</Link>
        </div>
      </section>
    </Page>
  );
}

/* ---------------------------------------------------------------- about */

function About() {
  return (
    <Page title="About">
      <article className="report">
        <header className="reportHead">
          <div className="reportMeta"><span className="statusPill">Available</span><span className="eyebrow">{SITE.location}</span></div>
          <h1 className="reportTitle">Hi, I'm Mohamed Shafeek.</h1>
          <p className="reportLede">{SITE.role}. {SITE.current}.</p>
        </header>
        <section className="reportSection">
          <div className="reportBody">{SITE.about.map((p) => <p key={p}>{p}</p>)}</div>
        </section>
        <section className="reportSection">
          <h2 className="reportHeading">Founder, Wakil Group</h2>
          <div className="reportBody"><p>I'm the founder of <a className="textLink" href="https://www.wakilgroup.com/" rel="noopener">Wakil Group</a> (مجموعة وكيل), a company for Microsoft 365 and AI solutions that organisations can trust. Wakil means the one you entrust to act for you.</p></div>
        </section>
        <section className="reportSection">
          <h2 className="reportHeading">Where I'll work</h2>
          <div className="reportBody">
            <p>{SITE.availability.remote} {SITE.availability.relocation}</p>
            <p>I've delivered for teams in the US, UK, Canada and across the GCC, so working across borders and time zones is normal for me.</p>
          </div>
        </section>
        <section className="reportSection">
          <h2 className="reportHeading">Credentials</h2>
          <Defs items={withVerify(SITE.credentials)} />
        </section>
        {SITE.learn_training && (
          <section className="reportSection">
            <h2 className="reportHeading">Microsoft Learn training</h2>
            <div className="reportBody">
              <p>{SITE.learn_training.trophies} learning paths and {SITE.learn_training.badges} modules completed on Microsoft Learn ({SITE.learn_training.as_of}). These are training completions, not certification exams. <a className="textLink" href={SITE.microsoft_learn} rel="me noopener" target="_blank">See them on Microsoft Learn</a>.</p>
              <p><strong>Learning paths:</strong></p>
              <ul>{SITE.learn_training.paths.map((t) => <li key={t}>{t}</li>)}</ul>
              <p><strong>Modules include:</strong> {SITE.learn_training.modules_sample.join("; ")}.</p>
            </div>
          </section>
        )}
        <section className="reportSection">
          <h2 className="reportHeading">Quick answers</h2>
          <Defs items={SITE.faq} />
        </section>
      </article>
      <section>
        <div className="sectionHead"><h2>Experience</h2></div>
        <ExperienceTable />
      </section>
    </Page>
  );
}

/* ---------------------------------------------------------------- notes */

const fmtDate = (d) => {
  try { return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
  catch { return d; }
};

function NoteList({ items }) {
  return (
    <div className="tableWrap">
      <table className="table">
        <thead><tr><th scope="col">Date</th><th scope="col">Note</th><th scope="col" className="hideSm">Tags</th></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.slug}>
              <td className="cellRef">{fmtDate(p.date)}</td>
              <td className="wrap"><Link href={`/notes/${p.slug}/`}>{p.title}</Link><br /><span className="cellMuted">{p.summary}</span></td>
              <td className="cellMuted hideSm">{p.tags.slice(0, 3).join(" · ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Notes() {
  return (
    <Page title="Notes">
      <section>
        <h1>Notes</h1>
        <p className="lede">Short, practical notes on SharePoint, SPFx, the Power Platform, PnP PowerShell and Microsoft 365 governance — what changed, and what it means if you run a tenant.</p>
      </section>
      {POSTS.length ? <NoteList items={POSTS} /> : (
        <div className="card empty">
          <h2 className="emptyTitle">The first notes are on their way.</h2>
          <p className="emptyBody">In the meantime, the case studies show the work in detail.</p>
          <div className="introActions"><Link className="button buttonGhost" href="/work/">Read the case studies</Link></div>
        </div>
      )}
    </Page>
  );
}

function NoteSidebar({ current }) {
  const others = POSTS.filter((p) => p.slug !== current).slice(0, 5);
  return (
    <aside className="noteSide" aria-label="About the author and more notes">
      <section className="card noteAuthor">
        <div className="noteAuthorHead">
          <Portrait />
          <div>
            <p className="noteAuthorName">{SITE.name}</p>
            <p className="cardMeta">{SITE.role}</p>
          </div>
        </div>
        <p className="noteAuthorText">I own SharePoint, Microsoft 365 and Power Platform end to end for a five-company group in the GCC. Big Four experience.</p>
        <div className="introActions">
          <Link className="button buttonGhost" href="/hire/">For recruiters</Link>
          <Link className="button buttonGhost" href="/contact/">Contact</Link>
        </div>
      </section>
      {others.length > 0 && (
        <section className="card">
          <p className="cardLabel">More notes</p>
          <ul className="highlights noteMore">
            {others.map((p) => <li key={p.slug}><Link href={`/notes/${p.slug}/`}>{p.title}</Link></li>)}
          </ul>
        </section>
      )}
      <section className="card">
        <p className="cardLabel">Case studies</p>
        <ul className="highlights noteMore">
          {WORK.slice(0, 3).map((w) => <li key={w.slug}><Link href={`/work/${w.slug}/`}>{w.title}</Link></li>)}
        </ul>
      </section>
    </aside>
  );
}

function Note({ meta }) {
  const [note, setNote] = useState(() => getCachedNote(meta.slug));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (note) return;
    let live = true;
    loadNote(meta.slug).then((n) => live && setNote(n)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [meta.slug, note]);

  return (
    <Page title={meta.title} crumb={["/notes/", "Notes"]}>
      <div className="noteLayout">
      <article className="report reportNote">
        <header className="reportHead">
          <div className="reportMeta">
            <span className="cellRef">{fmtDate(meta.date)}</span>
            <span className="eyebrow">By {SITE.name}</span>
            {meta.tags.map((t) => <span className="eyebrow" key={t}>{t}</span>)}
          </div>
          <h1 className="reportTitle">{meta.title}</h1>
          {meta.summary && <p className="reportLede">{meta.summary}</p>}
        </header>
        <section className="reportSection">
          {note ? <div className="reportBody prose noteBody" dangerouslySetInnerHTML={{ __html: note.html }} />
            : failed ? <p className="notice" role="alert">This note couldn't load. Check your connection and <a href={withBase(`/notes/${meta.slug}/`)}>reload</a>.</p>
            : <p className="muted" role="status"><span className="spinner" aria-hidden="true" /> Loading…</p>}
        </section>
        <footer className="reportFoot">{SITE.name} · {SITE.role}. Questions or a similar problem? <Link href="/contact/">Get in touch</Link>.</footer>
      </article>
        <NoteSidebar current={meta.slug} />
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- recruiters */

function Hire() {
  return (
    <Page title="For recruiters" primary={false}>
      <section className="intro">
        <Portrait eager />
        <div>
          <p className="eyebrow">For recruiters and hiring managers</p>
          <h1>{SITE.name} — SharePoint Developer &amp; Microsoft 365 Architect</h1>
          <p className="lede">5 years building on SharePoint, Microsoft 365, the Power Platform and Azure, for a Big Four firm, clients in the US, UK and Canada, and a five-company industrial group in the GCC. GCC-based, transferable residence visa.</p>
          <div className="introActions">
            <a className="button buttonPrimary" href={withBase(SITE.cv_url)} download onClick={() => trackEvent("cv-download")}>Download CV (PDF)</a>
            <a className="button buttonGhost" href={`mailto:${SITE.email}?subject=${encodeURIComponent("Role opportunity")}`}>Email me</a>
            <a className="button buttonGhost" href={SITE.linkedin} rel="me noopener" target="_blank">LinkedIn</a>
          </div>
        </div>
      </section>

      <section>
        <div className="sectionHead"><h2>Roles I'm open to</h2></div>
        <ul className="roleList">{SITE.target_roles.map((r) => <li key={r}>{r}</li>)}</ul>
        <p className="openTo"><strong>Locations:</strong> {SITE.target_locations}</p>
      </section>

      <section className="card">
        <h2>Quick facts</h2>
        <Defs items={withVerify(SITE.quick_facts)} />
      </section>

      <section className="card">
        <h2>Highlights</h2>
        <ul className="highlights">
          {SITE.highlights.map(([slug, text]) => (
            <li key={slug}><Link href={`/work/${slug}/`}>{text}</Link></li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Skills</h2>
        <Defs items={SITE.keyword_groups} />
      </section>

      <section>
        <div className="sectionHead"><h2>Experience</h2><Link href="/about/">Full profile →</Link></div>
        <ExperienceTable />
      </section>
    </Page>
  );
}

/* ---------------------------------------------------------------- contact */

const TOPICS = ["Job or contract role", "Project enquiry", "Microsoft 365 review call", "Ongoing support enquiry", "Career guidance call", "Something else"];

/* ---- contact form safety ----
   Everything here runs in the browser, so it stops casual abuse and mistakes; the form service
   (Formspree) does the real server-side spam filtering. Nothing a visitor types is ever rendered as
   HTML on this site (React escapes text), so the form can't be used to inject code into the page. */
const LIMITS = { name: [2, 80], email: [6, 254], company: [0, 100], link: [0, 300], message: [20, 4000] };
const MIN_FILL_MS = 3000;        // real people take longer than 3 seconds to fill a form; bots don't
const RESEND_GAP_MS = 60000;     // one message a minute from the same tab
const DRAFT_KEY = "contact-draft";
const SENT_KEY = "contact-last-sent";
const store = (() => { try { return window.sessionStorage; } catch { return null; } })();
function readDraft() { try { return JSON.parse(store?.getItem(DRAFT_KEY) || "null"); } catch { return null; } }
function writeDraft(v) { try { v ? store?.setItem(DRAFT_KEY, JSON.stringify(v)) : store?.removeItem(DRAFT_KEY); } catch { /* storage blocked */ } }
// Remove control characters (keeps normal line breaks and tabs) and trim.
const clean = (v) => String(v || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "").trim();
const countLinks = (v) => (v.match(/https?:\/\/|www\./gi) || []).length;

function validate(f) {
  const e = {};
  const len = (k) => clean(f[k]).length;
  if (len("name") < LIMITS.name[0]) e.name = "Please enter your name.";
  else if (len("name") > LIMITS.name[1] || /https?:|www\.|[<>{}]/i.test(f.name)) e.name = "Please enter just your name.";
  if (!/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(clean(f.email)) || len("email") > LIMITS.email[1]) e.email = "Please enter a valid email address, so I can reply.";
  if (len("company") > LIMITS.company[1] || /[<>{}]/.test(f.company)) e.company = "Please keep this to the company name.";
  if (clean(f.link) && (!/^https:\/\/[^\s<>"']+$/i.test(clean(f.link)) || len("link") > LIMITS.link[1])) e.link = "Please paste a full link starting with https://";
  if (len("message") < LIMITS.message[0]) e.message = "Please write a little more: a sentence or two is enough.";
  else if (len("message") > LIMITS.message[1]) e.message = `Please keep the message under ${LIMITS.message[1]} characters.`;
  else if (countLinks(f.message) > 3) e.message = "Please include no more than three links.";
  else if (/<\s*(script|iframe|object|embed|svg|img)\b|javascript:/i.test(f.message)) e.message = "Please send plain text only.";
  return e;
}

function Contact() {
  const { navigate } = useRouter();
  const [form, setForm] = useState({ name: "", email: "", company: "", link: "", topic: TOPICS[0], message: "" });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | offline | error | wait
  const [startedAt] = useState(() => Date.now());

  useEffect(() => {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* older versions kept drafts here */ }
    const draft = readDraft();
    const topic = new URLSearchParams(location.search).get("topic");
    setForm((f) => ({ ...f, ...(draft || {}), ...(topic && TOPICS.includes(topic) ? { topic } : {}) }));
  }, []);

  const update = (k) => (e) => {
    const next = { ...form, [k]: e.target.value }; setForm(next); writeDraft(next);
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const body = () => `${clean(form.message)}\n\n${clean(form.link) ? `Link: ${clean(form.link)}\n` : ""}— ${clean(form.name)}${clean(form.company) ? `, ${clean(form.company)}` : ""}\n${clean(form.email)}`;
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(`Website: ${form.topic}`)}&body=${encodeURIComponent(body())}`;
  const formspree = SITE.formspree_id ? `https://formspree.io/f/${encodeURIComponent(SITE.formspree_id)}` : "";

  async function onSubmit(e) {
    e.preventDefault();
    const el = e.currentTarget;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) { el.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus(); return; }
    // Bot traps: the hidden field is filled, or the form was submitted impossibly fast. Pretend it worked.
    if (el.elements._gotcha?.value || Date.now() - startedAt < MIN_FILL_MS) { navigate("/thanks/"); return; }
    const last = Number(store?.getItem(SENT_KEY) || 0);
    if (Date.now() - last < RESEND_GAP_MS) { setState("wait"); return; }
    if (!formspree) { location.href = mailto; return; }
    if (!navigator.onLine) { setState("offline"); return; }
    setState("sending");
    try {
      const data = new FormData();
      data.append("name", clean(form.name));
      data.append("email", clean(form.email));
      data.append("company", clean(form.company));
      data.append("link", clean(form.link));
      data.append("topic", TOPICS.includes(form.topic) ? form.topic : "Something else");
      data.append("message", clean(form.message));
      data.append("_subject", `Website: ${TOPICS.includes(form.topic) ? form.topic : "Message"}`);
      data.append("_replyto", clean(form.email));
      data.append("_gotcha", "");
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(formspree, { method: "POST", headers: { Accept: "application/json" }, body: data, signal: ctrl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
      clearTimeout(t);
      if (!res.ok) throw new Error(String(res.status));
      try { store?.setItem(SENT_KEY, String(Date.now())); } catch { /* ignore */ }
      writeDraft(null);
      trackEvent(`contact-form:${form.topic}`);
      navigate("/thanks/");
    } catch {
      setState(navigator.onLine ? "error" : "offline");
    }
  }

  const field = (k, label, input, opt) => (
    <div className="formRow">
      <label htmlFor={`f-${k}`}>{label}{opt && <span className="opt"> (optional)</span>}</label>
      {input}
      {errors[k] && <p className="fieldError" id={`f-${k}-err`} role="alert">{errors[k]}</p>}
    </div>
  );
  const aria = (k) => ({ "aria-invalid": errors[k] ? "true" : undefined, "aria-describedby": errors[k] ? `f-${k}-err` : undefined });

  return (
    <Page title="Contact" primary={false}>
      <section>
        <h1>Contact</h1>
        <p className="lede">The quickest way to reach me is the form below or email. I reply by email or WhatsApp, usually within one working day (GCC time). I don't take unscheduled calls; if a call would help, I'll reply with a few times that suit both of us.</p>
      </section>
      <div className="contactWays">
        <a className="card cw" href="#f-name">
          <span className="cwIcon"><Icon name="writing" size={18} /></span>
          <span className="cwBody"><strong>Send a message</strong><span>Use the form below. It takes a minute.</span></span>
          <span className="cwGo">Write a message <Icon name="arrow" size={14} /></span>
        </a>
        <a className="card cw" href={`mailto:${SITE.email}?subject=${encodeURIComponent("Website enquiry")}`}>
          <span className="cwIcon"><Icon name="contact" size={18} /></span>
          <span className="cwBody"><strong>Email</strong><span>{SITE.email.split("@")[0]}@<wbr />{SITE.email.split("@")[1]}</span></span>
          <span className="cwGo">Send an email <Icon name="arrow" size={14} /></span>
        </a>
        <a className="card cw" href={SITE.linkedin} rel="me noopener" target="_blank">
          <span className="cwIcon"><Icon name="linkedin" size={18} /></span>
          <span className="cwBody"><strong>LinkedIn</strong><span>Message me directly on LinkedIn.</span></span>
          <span className="cwGo">Open LinkedIn <Icon name="external" size={14} /></span>
        </a>
        {SITE.whatsapp?.length > 0 && (
          <div className="card cw">
            <span className="cwIcon"><Icon name="chat" size={18} /></span>
            <span className="cwBody"><strong>WhatsApp</strong><span>Messages only, no calls please.</span></span>
            <ul className="cwRows">
              {SITE.whatsapp.map(([where, num, shown]) => (
                <li key={num}>
                  <a rel="noopener noreferrer" target="_blank"
                    href={`https://wa.me/${num}?text=${encodeURIComponent("Hi Mohamed, I found your portfolio and would like to talk about ")}`}
                    aria-label={`Chat on WhatsApp, ${where} number ${shown}`} onClick={() => trackEvent(`whatsapp:${where}`)}>
                    <span className="cwRowText"><span className="cwTag">{where}</span><span className="cwNum">{shown}</span></span><Icon name="arrow" size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="formGrid">
        <form className="card form" name="contact" method="POST" action={formspree || `mailto:${SITE.email}`} onSubmit={onSubmit} noValidate>
          <p className="hp" aria-hidden="true"><label>Leave this empty <input name="_gotcha" tabIndex={-1} autoComplete="off" /></label></p>
          {field("name", "Your name", <input id="f-name" className="input" name="name" autoComplete="name" required maxLength={LIMITS.name[1]} value={form.name} onChange={update("name")} {...aria("name")} />)}
          {field("email", "Email (I'll reply here)", <input id="f-email" className="input" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={LIMITS.email[1]} value={form.email} onChange={update("email")} {...aria("email")} />)}
          {field("company", "Company", <input id="f-company" className="input" name="company" autoComplete="organization" maxLength={LIMITS.company[1]} value={form.company} onChange={update("company")} {...aria("company")} />, true)}
          {field("topic", "What is it about?", <select id="f-topic" className="input" name="topic" value={form.topic} onChange={update("topic")}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>)}
          {field("link", "Link to the job or project", <input id="f-link" className="input" name="link" type="url" inputMode="url" placeholder="https://" maxLength={LIMITS.link[1]} value={form.link} onChange={update("link")} {...aria("link")} />, true)}
          {field("message", "Message", <textarea id="f-message" className="input" name="message" rows={6} required maxLength={LIMITS.message[1]} value={form.message} onChange={update("message")} {...aria("message")}
              placeholder="For a role: the job title, location and a link. For a project: what you run on Microsoft 365, what's not working, and any deadline." />)}
          <div className="formFoot">
            <button className="button buttonPrimary" type="submit" disabled={state === "sending"}>
              {state === "sending" ? <><span className="spinner" aria-hidden="true" />Sending</> : "Send message"}
            </button>
            {state === "idle" && <span className="muted">{formspree ? "Goes straight to my inbox." : "Opens your email app with the message ready."}</span>}
          </div>
          <p className="formPrivacy">{formspree
            ? "Your message is sent securely (HTTPS) to my inbox through Formspree, a form service. It isn't stored on this website, and I don't share it."
            : "Your message opens in your own email app, ready to send. Nothing is stored on this website."} Please don't send passwords or confidential documents through this form.</p>
          {state === "wait" && <p className="notice" role="status">Your last message was sent less than a minute ago. Please wait a moment before sending another.</p>}
          {state === "offline" && <p className="notice" role="status">You're offline. Your message is saved in this tab. Send it again when you're back online, or <a href={mailto}>send it by email</a>.</p>}
          {state === "error" && <p className="notice" role="alert">That didn't go through. Your message is saved in this tab. Try again, or <a href={mailto}>send it by email</a>.</p>}
        </form>
        <aside className="card">
          <p className="cardLabel">Good to know</p>
          <Defs items={[
            ["Replies", "By email, usually within one working day"],
            ["Calls", "By appointment only. I'll suggest times by email or WhatsApp"],
            ["Time zone", "GCC (UTC+3)"],
            ["Recruiters", <><Link className="textLink" href="/hire/">CV and one-page summary</Link></>],
            ["Microsoft Learn", <a className="textLink" href={SITE.microsoft_learn} rel="me noopener" target="_blank">Profile and credentials</a>],
          ]} />
        </aside>
      </div>
    </Page>
  );
}

function Thanks() {
  return (
    <Page title="Message sent">
      <div className="card empty" role="status">
        <span className="statusPill">Sent</span>
        <h1 className="emptyTitle">Thanks, I've got your message.</h1>
        <p className="emptyBody">I'll reply from {SITE.email} as soon as I can. If it's urgent, LinkedIn works too.</p>
        <div className="introActions"><Link className="button buttonGhost" href="/work/">Read the case studies</Link></div>
      </div>
    </Page>
  );
}

function NotFound() {
  return (
    <Page title="Not found">
      <div className="card empty">
        <h1 className="emptyTitle">That page isn't here.</h1>
        <p className="emptyBody">The site was rebuilt recently, so an old link may have moved.</p>
        <div className="introActions">
          <Link className="button buttonGhost" href="/">Overview</Link>
          <Link className="button buttonGhost" href="/work/">Case studies</Link>
        </div>
      </div>
    </Page>
  );
}

export function Route({ path }) {
  const c = findCase(path);
  if (c) return <Case c={c} />;
  const post = findPost(path);
  if (post) return <Note meta={post} key={post.slug} />;
  const topic = findTopic(path);
  if (topic) return <Topic t={topic} />;
  switch (path) {
    case "/": return <Home />;
    case "/hire/": return <Hire />;
    case "/notes/": return <Notes />;
    case "/work/": return <Work />;
    case "/services/": return <Services />;
    case "/about/": return <About />;
    case "/contact/": return <Contact />;
    case "/thanks/": return <Thanks />;
    default: return <NotFound />;
  }
}
