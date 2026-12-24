import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Briefcase, CalendarBlank, CaretDown, ChartBar, ChartLineUp, ChartPieSlice, ChatCircleText, Check,
  Eye, Flag, HourglassMedium, Kanban, Lightning, LinkSimple, List, ListChecks, LockSimple, NotePencil, Plus, Rows,
  SealCheck, ShieldCheck, Sparkle, Table, Users, X,
} from './icons';
import { prefersReducedMotion, useReveal, useScrollMotion, useSpotlight } from './motion';

// The landing page uses the dashboard's own tokens (website.css), so the step
// from /website into the app or the demo never changes the visual language.
const APP_URL = '/';
const DEMO_URL = '/demo';

const PRODUCT_MENU = [
  { icon: NotePencil, tint: 'violet', title: 'Meetings', text: 'Templates, notes and AI follow-ups.', href: '#product' },
  { icon: Kanban, tint: 'sky', title: 'Board and timeline', text: 'One workflow, four views.', href: '#views' },
  { icon: Briefcase, tint: 'emerald', title: 'My Work', text: 'Every task assigned to you.', href: '#features' },
  { icon: ChartBar, tint: 'amber', title: 'Reports', text: 'Sprint, workload and portfolio health.', href: '#features' },
];

const NAV = [
  { href: '#workflow', label: 'Workflow' },
  { href: '#views', label: 'Views' },
  { href: '#faq', label: 'FAQ' },
];

// Same four steps as the dashboard Board (src/constants/workflow.js).
const WORKFLOW = [
  { label: 'To do', tint: 'slate', icon: ListChecks, text: 'Captured from a meeting or added by hand, with an owner and a due date.' },
  { label: 'In progress', tint: 'sky', icon: HourglassMedium, text: 'Someone is on it. Time in progress is tracked on the task.' },
  { label: 'In review', tint: 'violet', icon: Eye, text: 'Ready for a second look before it counts as finished.' },
  { label: 'Done', tint: 'emerald', icon: SealCheck, text: 'Closed, and counted in sprint and team reports straight away.' },
];

const DEMO_TASKS = [
  { key: 'AR-103', title: 'Fix navigation focus order', team: 'Engineering', priority: 'Major', who: 'DO' },
  { key: 'AR-101', title: 'Finalize hero illustration', team: 'Design', priority: 'Blocker', who: 'MC' },
  { key: 'AR-102', title: 'Write pricing page FAQ copy', team: 'Marketing', priority: 'Major', who: 'SL' },
];

const VIEWS = [
  { id: 'board', label: 'Board', icon: Kanban, image: '/site/board.webp', title: 'Drag work across the workflow', text: 'Columns follow the four steps. Filter by team, epic, feature or label, and drop a card to move it on.' },
  { id: 'timeline', label: 'Timeline', icon: CalendarBlank, image: '/site/timeline.webp', title: 'See dates before they slip', text: 'A Gantt view grouped by epic, with today marked, so overlaps and late starts are obvious.' },
  { id: 'tasks', label: 'All Tasks', icon: Table, image: '/site/tasks.webp', title: 'Edit everything in one table', text: 'Change status, assignee and priority inline, select in bulk, and export the list as CSV.' },
  { id: 'reports', label: 'Reports', icon: ChartLineUp, image: '/site/reports.webp', title: 'Know how the sprint is going', text: 'Burndown, velocity, workload and a status split that uses the same four steps as the Board.' },
  { id: 'detail', label: 'Task detail', icon: Rows, image: '/site/detail.webp', title: 'All context on the task', text: 'Description, people, dates, subtasks, comments and a history of every status change.' },
];

const PRINCIPLES = [
  { icon: Lightning, title: 'One workflow', text: 'To do, In progress, In review, Done. The same four steps on every view and every report.' },
  { icon: ShieldCheck, title: 'Clear roles', text: 'Admins, editors and viewers per project. Viewers can browse and filter but never change work.' },
  { icon: ChatCircleText, title: 'Meetings first', text: 'Decisions start in a meeting, so the meeting is where tasks are created, not a separate tool.' },
];

const FAQS = [
  { q: 'What is Synqra?', a: 'Synqra is a workspace for small teams that run on meetings. Notes, tasks, boards, timelines and reports live in one place, so every decision from a meeting becomes a tracked task with an owner and a due date.' },
  { q: 'How do meeting notes become tasks?', a: 'Start a meeting from a template and take notes as usual. Synqra suggests the action items, and you review them once, setting assignee, priority and status, before they are created as tasks.' },
  { q: 'What does the workflow look like?', a: 'Every task moves through four steps: To do, In progress, In review and Done. The Board, the task table, My Work and Reports all use these same steps.' },
  { q: 'Can I try it without signing up?', a: 'Yes. The live demo opens a workspace with sample projects, tasks and meetings. Everything you change stays in your own browser, and you can reset it at any time.' },
  { q: 'Can I invite people outside my company?', a: 'Yes. Invite collaborators per project as an editor or a viewer, or share a project by link. Admins manage people and access from one page.' },
  { q: 'Does it work on my phone?', a: 'Yes. The workspace adapts to tablets and phones, so you can check what needs attention or update a task between meetings.' },
];

function useCycle(length, interval, enabled = true) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => setIndex((value) => (value + 1) % length), interval);
    return () => clearInterval(timer);
  }, [length, interval, enabled]);
  return [index, setIndex];
}

function Logo() {
  return <img className="lp-logo" src="/site/synqra-logo.png" alt="Synqra" width="132" height="32" />;
}

function Mono({ children }) {
  return <span className="lp-mono">{children}</span>;
}

function Avatar({ initials, tint = 'violet' }) {
  return <span className={`lp-avatar tint-${tint}`}>{initials}</span>;
}

function PriorityChip({ value }) {
  return <span className={`lp-priority is-${value.toLowerCase()}`}><Flag size={12} weight="fill" />{value}</span>;
}

function StepPill({ step }) {
  const meta = WORKFLOW.find((item) => item.label === step) || WORKFLOW[0];
  return <span className={`lp-step tint-${meta.tint}`}><i />{step}</span>;
}

/* ---------- Navigation ---------- */

function ProductMenu({ onNavigate }) {
  return (
    <div className="lp-mega" role="menu" aria-label="Product">
      <div className="lp-mega-list">
        <Mono>Product</Mono>
        {PRODUCT_MENU.map(({ icon: Icon, tint, title, text, href }) => (
          <a key={title} role="menuitem" className="lp-mega-item" href={href} onClick={onNavigate}>
            <span className={`lp-tile tint-${tint}`}><Icon size={18} /></span>
            <span><strong>{title}</strong><small>{text}</small></span>
          </a>
        ))}
      </div>
      <div className="lp-mega-preview">
        <Mono>From a meeting</Mono>
        <div className="lp-mini-note">
          <p className="lp-mini-note-title">Weekly design sync</p>
          <p className="is-marked">Maya finalizes the hero crops by Friday.</p>
          <p className="is-marked">Daniel fixes keyboard focus order.</p>
        </div>
        <div className="lp-mini-arrow"><Sparkle size={14} weight="fill" /> 2 tasks suggested</div>
        <div className="lp-mini-task"><StepPill step="To do" /><span>Fix navigation focus order</span><Avatar initials="DO" tint="sky" /></div>
        <a className="lp-mega-cta" href={DEMO_URL}>Open the demo workspace <ArrowRight size={14} /></a>
      </div>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const hoverAt = useRef(0);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setMenu(false); };
    const onClick = (event) => { if (!menuRef.current?.contains(event.target)) setMenu(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onClick); };
  }, [menu]);
  const close = () => { setOpen(false); setMenu(false); };
  return (
    <header className={`lp-nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <span className="lp-progress" aria-hidden="true" />
      <div className="lp-container lp-nav-row">
        <a href="#top" className="lp-nav-brand" aria-label="Synqra home"><Logo /></a>
        <nav className="lp-nav-links" aria-label="Main">
          <div className="lp-nav-product" ref={menuRef} onMouseEnter={() => { hoverAt.current = Date.now(); setMenu(true); }} onMouseLeave={() => setMenu(false)}>
            {/* A click right after hover-open would close the menu again, so it only toggles once hover has settled. */}
            <button type="button" className="lp-nav-link" aria-expanded={menu} aria-haspopup="menu" onClick={() => { if (Date.now() - hoverAt.current > 400) setMenu((value) => !value); }}>
              Product <CaretDown size={13} />
            </button>
            {menu && <ProductMenu onNavigate={close} />}
          </div>
          {NAV.map((item) => <a key={item.href} className="lp-nav-link" href={item.href}>{item.label}</a>)}
        </nav>
        <div className="lp-nav-actions">
          <a className="lp-btn lp-btn-ghost" href={APP_URL}>Sign in</a>
          <a className="lp-btn lp-btn-primary" href={DEMO_URL}>Try the demo</a>
          <button type="button" className="lp-nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lp-nav-sheet">
          {PRODUCT_MENU.map(({ icon: Icon, tint, title, href }) => (
            <a key={title} href={href} onClick={close}><span className={`lp-tile tint-${tint}`}><Icon size={16} /></span>{title}</a>
          ))}
          {NAV.map((item) => <a key={item.href} href={item.href} onClick={close}>{item.label}</a>)}
          <div className="lp-nav-sheet-actions">
            <a className="lp-btn lp-btn-outline" href={APP_URL}>Sign in</a>
            <a className="lp-btn lp-btn-primary" href={DEMO_URL}>Try the demo</a>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero() {
  return (
    <section className="lp-hero" id="top">
      <div className="lp-grid" aria-hidden="true" />
      <div className="lp-container lp-hero-copy">
        <a className="lp-eyebrow" href={DEMO_URL} data-reveal="rise">
          <span className="lp-eyebrow-tag">New</span> Live demo workspace, no sign-up <ArrowRight size={13} />
        </a>
        <h1 data-reveal="rise" style={{ '--i': 1 }}>Turn meeting notes into work your team finishes.</h1>
        <p data-reveal="rise" style={{ '--i': 2 }}>
          Synqra keeps meetings, tasks, boards and reports in one calm workspace. Every decision gets an owner, a date and one clear workflow from To do to Done.
        </p>
        <div className="lp-hero-actions" data-reveal="rise" style={{ '--i': 3 }}>
          <a className="lp-btn lp-btn-primary lp-btn-lg" href={DEMO_URL}>Try the live demo <ArrowRight size={16} /></a>
          <a className="lp-btn lp-btn-outline lp-btn-lg" href={APP_URL}>Get started free</a>
        </div>
        <ul className="lp-hero-points" data-reveal="rise" style={{ '--i': 4 }}>
          <li><Check size={14} weight="bold" /> Sample data, ready to click</li>
          <li><Check size={14} weight="bold" /> Changes stay in your browser</li>
        </ul>
      </div>
      <div className="lp-container lp-hero-stage" data-reveal="rise" data-enter style={{ '--i': 4 }}>
        <div className="lp-shot lp-shot-back" aria-hidden="true">
          <Mono>Board</Mono>
          <img src="/site/board.webp" alt="" width="2000" height="1250" />
        </div>
        <figure className="lp-shot lp-shot-main">
          <div className="lp-shot-bar"><i /><i /><i /><span>synqra · Overview</span></div>
          <img src="/site/overview.webp" alt="Synqra overview with tasks that need attention, the four-step workflow, meetings and a project summary" width="2000" height="1250" fetchPriority="high" />
        </figure>
        <div className="lp-float lp-float-note" data-parallax="0.12" aria-hidden="true">
          <span className="lp-tile tint-violet"><NotePencil size={16} /></span>
          <div><strong>Weekly design sync</strong><small>3 action items found</small></div>
        </div>
        <div className="lp-float lp-float-move" data-parallax="0.08" aria-hidden="true">
          <Avatar initials="SL" tint="amber" />
          <div><strong>Pricing FAQ copy</strong><small><StepPill step="In progress" /> <ArrowRight size={11} /> <StepPill step="In review" /></small></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Product cards: Meetings → Tasks → Reports ---------- */

function ProductCards() {
  return (
    <section className="lp-section" id="product">
      <div className="lp-container">
        <div className="lp-head" data-reveal="rise">
          <Mono>How it works</Mono>
          <h2>From the meeting room to done, in one place.</h2>
          <p>No copying notes into a tracker afterwards. The meeting is where the work starts.</p>
        </div>
        <div className="lp-cards">
          <article className="lp-card lp-spot" data-reveal="rise" style={{ '--i': 0 }}>
            <div className="lp-card-ui lp-ui-note">
              <div className="lp-ui-toolbar"><span className="lp-tile tint-violet"><NotePencil size={14} /></span><b>Sprint 14 planning</b><small>Template · Planning</small></div>
              <p className="lp-ui-h"># Decisions</p>
              <p>- Ship the pricing table before Jan 2</p>
              <p className="is-marked">- Sara owns the FAQ copy</p>
              <p className="is-marked">- Rafi checks bundle size under 150 KB</p>
            </div>
            <span className="lp-card-num">01</span>
            <h3>Write the meeting</h3>
            <p>Start from a template for standups, planning or client reviews, and take notes the way you already do.</p>
          </article>
          <article className="lp-card lp-spot" data-reveal="rise" style={{ '--i': 1 }}>
            <div className="lp-card-ui lp-ui-ai">
              <div className="lp-ui-toolbar"><span className="lp-tile tint-sky"><Sparkle size={14} weight="fill" /></span><b>AI review</b><small>2 selected</small></div>
              {[['Write pricing page FAQ copy', 'SL', 'amber'], ['Homepage budget under 150 KB', 'RP', 'emerald']].map(([title, who, tint]) => (
                <div className="lp-ui-row" key={title}><span className="lp-check"><Check size={11} weight="bold" /></span><span>{title}</span><Avatar initials={who} tint={tint} /></div>
              ))}
              <div className="lp-ui-row is-muted"><span className="lp-check is-empty" /><span>Follow up next week</span></div>
              <span className="lp-ui-button">Create 2 tasks</span>
            </div>
            <span className="lp-card-num">02</span>
            <h3>Review the follow-ups</h3>
            <p>Synqra suggests action items. Set the assignee, priority and status once, then create them as tasks.</p>
          </article>
          <article className="lp-card lp-spot" data-reveal="rise" style={{ '--i': 2 }}>
            <div className="lp-card-ui lp-ui-report">
              <div className="lp-ui-toolbar"><span className="lp-tile tint-emerald"><ChartPieSlice size={14} /></span><b>Sprint 14</b><small>Active</small></div>
              <div className="lp-ui-bars">
                {[['To do', 4, 'slate'], ['In progress', 3, 'sky'], ['In review', 3, 'violet'], ['Done', 4, 'emerald']].map(([label, value, tint]) => (
                  <div key={label}><span>{label}</span><i className={`tint-${tint}`} style={{ '--w': `${value * 22}%` }} /><b>{value}</b></div>
                ))}
              </div>
            </div>
            <span className="lp-card-num">03</span>
            <h3>Track it to done</h3>
            <p>Tasks land on the Board and in each person’s My Work. Reports update as cards move.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- Workflow: the one flow ---------- */

function Workflow() {
  const [step, setStep] = useCycle(WORKFLOW.length, 2400);
  return (
    <section className="lp-section lp-section-tinted" id="workflow">
      <div className="lp-container">
        <div className="lp-head" data-reveal="rise">
          <Mono>One workflow</Mono>
          <h2>Four steps. Every view, every report.</h2>
          <p>A task is always in exactly one place, so nobody has to ask what “almost done” means.</p>
        </div>
        <div className="lp-flow" data-reveal="rise">
          {WORKFLOW.map(({ label, tint, icon: Icon, text }, index) => (
            <button type="button" key={label} className={`lp-flow-step lp-spot tint-${tint}${index === step ? ' is-active' : ''}`} onClick={() => setStep(index)} aria-pressed={index === step}>
              <div className="lp-flow-top">
                <span className={`lp-tile tint-${tint}`}><Icon size={18} /></span>
                <span className="lp-flow-index">{index + 1}/4</span>
              </div>
              <h3>{label}</h3>
              <p>{text}</p>
              <div className="lp-flow-slot">
                {index === step && (
                  <div className="lp-flow-card" key={step}>
                    <small>AR-102 · Marketing</small>
                    <strong>Write pricing page FAQ copy</strong>
                    <span><PriorityChip value="Major" /><Avatar initials="SL" tint="amber" /></span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Views: tabbed product screenshots ---------- */

const VIEW_DURATION = 6500;

function Views() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setActive((value) => (value + 1) % VIEWS.length), VIEW_DURATION);
    return () => clearTimeout(timer);
  }, [active, paused]);
  const view = VIEWS[active];
  return (
    <section className="lp-section" id="views">
      <div className="lp-container">
        <div className="lp-head" data-reveal="rise">
          <Mono>Views</Mono>
          <h2>The same tasks, the way each person works.</h2>
        </div>
        <div className="lp-views" data-reveal="rise" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <div className="lp-views-tabs" role="tablist" aria-label="Product views">
            {VIEWS.map(({ id, label, icon: Icon, title, text }, index) => (
              <button
                key={id}
                id={`view-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-controls="view-panel"
                className={`lp-views-tab${index === active ? ' is-active' : ''}`}
                onClick={() => setActive(index)}
              >
                <span className="lp-views-tab-head"><Icon size={17} /> {label}</span>
                <span className="lp-views-tab-body"><strong>{title}</strong>{text}</span>
                {index === active && !paused && <i className="lp-views-progress" style={{ animationDuration: `${VIEW_DURATION}ms` }} />}
              </button>
            ))}
          </div>
          <div className="lp-views-frame" id="view-panel" role="tabpanel" aria-labelledby={`view-tab-${view.id}`}>
            <Mono>{view.label}</Mono>
            {VIEWS.map((item, index) => (
              <img key={item.id} src={item.image} alt={index === active ? `${item.label} view in Synqra` : ''} aria-hidden={index !== active} className={index === active ? 'is-active' : ''} loading={index ? 'lazy' : 'eager'} width="2000" height="1250" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Pastel feature sections ---------- */

function Features() {
  return (
    <section className="lp-section" id="features">
      <div className="lp-container">
        <div className="lp-head" data-reveal="rise">
          <Mono>Built in</Mono>
          <h2>Everything a small team checks every day.</h2>
        </div>
        <div className="lp-features">
          <article className="lp-feature lp-spot tint-violet" data-reveal="rise">
            <div className="lp-feature-copy">
              <span className="lp-tile tint-violet"><Briefcase size={18} /></span>
              <h3>My Work, for everyone</h3>
              <p>Each person opens Synqra to their own list, grouped by workflow step, with overdue dates in red.</p>
            </div>
            <div className="lp-feature-stage"><div className="lp-feature-ui">
              {[['In progress', DEMO_TASKS[0]], ['In progress', DEMO_TASKS[1]], ['In review', DEMO_TASKS[2]]].map(([step, task]) => (
                <div className="lp-ui-line" key={task.key}><StepPill step={step} /><small>{task.key}</small><span>{task.title}</span></div>
              ))}
            </div></div>
          </article>
          <article className="lp-feature lp-spot tint-sky" data-reveal="rise" style={{ '--i': 1 }}>
            <div className="lp-feature-copy">
              <span className="lp-tile tint-sky"><CalendarBlank size={18} /></span>
              <h3>Sprints with real dates</h3>
              <p>Plan a sprint, drag tasks in, and watch the burndown against the ideal line as work closes.</p>
            </div>
            <div className="lp-feature-stage"><div className="lp-feature-ui lp-ui-burn" aria-hidden="true">
              <svg viewBox="0 0 240 96" preserveAspectRatio="none">
                <path className="ideal" d="M0 8 L240 88" />
                <path className="actual" pathLength="1" d="M0 8 L40 14 L80 30 L120 34 L160 58 L200 66" />
              </svg>
              <div className="lp-ui-axis"><span>Dec 18</span><span>Today</span><span>Jan 1</span></div>
            </div></div>
          </article>
          <article className="lp-feature lp-spot tint-emerald" data-reveal="rise">
            <div className="lp-feature-copy">
              <span className="lp-tile tint-emerald"><Users size={18} /></span>
              <h3>Team workload at a glance</h3>
              <p>See who has too much open work before the sprint starts, not after it ends.</p>
            </div>
            <div className="lp-feature-stage"><div className="lp-feature-ui">
              {[['Maya Chen', 'MC', 'violet', 3, 4], ['Daniel Okafor', 'DO', 'sky', 2, 3], ['Sara Lindqvist', 'SL', 'amber', 2, 2], ['Rafi Pratama', 'RP', 'emerald', 1, 3]].map(([name, who, tint, open, total]) => (
                <div className="lp-ui-load" key={name}><Avatar initials={who} tint={tint} /><span>{name}</span><i style={{ '--w': `${(open / total) * 100}%` }} /><b>{open}/{total}</b></div>
              ))}
            </div></div>
          </article>
          <article className="lp-feature lp-spot tint-amber" data-reveal="rise" style={{ '--i': 1 }}>
            <div className="lp-feature-copy">
              <span className="lp-tile tint-amber"><LockSimple size={18} /></span>
              <h3>Sharing that stays in control</h3>
              <p>Invite editors and viewers per project, or share by link. Admins see every member in one place.</p>
            </div>
            <div className="lp-feature-stage"><div className="lp-feature-ui">
              {[['Alex Rivera', 'AR', 'violet', 'Admin'], ['Maya Chen', 'MC', 'sky', 'Editor'], ['Client team', null, null, 'Viewer']].map(([name, who, tint, role]) => (
                <div className="lp-ui-member" key={name}>
                  {who ? <Avatar initials={who} tint={tint} /> : <span className="lp-tile tint-slate lp-tile-sm"><LinkSimple size={13} /></span>}
                  <span>{name}</span><em>{role}</em>
                </div>
              ))}
            </div></div>
          </article>
        </div>
        <div className="lp-principles">
          {PRINCIPLES.map(({ icon: Icon, title, text }, index) => (
            <div className="lp-principle lp-spot" key={title} data-reveal="rise" style={{ '--i': index }}>
              <Icon size={20} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="lp-section" id="faq">
      <div className="lp-container lp-faq">
        <div className="lp-head lp-head-left" data-reveal="rise">
          <Mono>FAQ</Mono>
          <h2>Questions, answered.</h2>
          <p>Still curious? The demo is the fastest way to find out.</p>
          <a className="lp-btn lp-btn-outline" href={DEMO_URL}>Open the demo <ArrowUpRight size={15} /></a>
        </div>
        <div className="lp-faq-list">
          {FAQS.map((item, index) => {
            const expanded = open === index;
            return (
              <div className={`lp-faq-item lp-spot${expanded ? ' is-open' : ''}`} key={item.q}>
                <button type="button" aria-expanded={expanded} aria-controls={`faq-${index}`} id={`faq-q-${index}`} onClick={() => setOpen(expanded ? -1 : index)}>
                  {item.q}<span className="lp-faq-icon" aria-hidden="true"><Plus size={16} /></span>
                </button>
                <div className="lp-faq-answer" id={`faq-${index}`} role="region" aria-labelledby={`faq-q-${index}`} hidden={!expanded}>
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- CTA + footer ---------- */

function FinalCta() {
  return (
    <section className="lp-section lp-section-cta">
      <div className="lp-container">
        <div className="lp-cta" data-reveal="rise">
          <div className="lp-cta-grid" aria-hidden="true" />
          <Mono>Try it now</Mono>
          <h2>Click around a real workspace, no sign-up.</h2>
          <p>Three sample projects, a running sprint and a week of meetings. Nothing to install, nothing to sign up for.</p>
          <div className="lp-hero-actions">
            <a className="lp-btn lp-btn-primary lp-btn-lg" href={DEMO_URL}>Try the live demo <ArrowRight size={16} /></a>
            <a className="lp-btn lp-btn-outline lp-btn-lg" href={APP_URL}>Create a workspace</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer-top">
        <div className="lp-footer-brand">
          <Logo />
          <p>Meetings, tasks and reports in one calm workspace.</p>
        </div>
        <div className="lp-footer-cols">
          <div>
            <h4>Product</h4>
            <a href="#product">How it works</a>
            <a href="#workflow">Workflow</a>
            <a href="#views">Views</a>
            <a href="#features">Features</a>
          </div>
          <div>
            <h4>Try</h4>
            <a href={DEMO_URL}>Live demo</a>
            <a href="#faq">FAQ</a>
          </div>
          <div>
            <h4>Account</h4>
            <a href={APP_URL}>Sign in</a>
            <a href={APP_URL}>Create workspace</a>
          </div>
        </div>
      </div>
      <div className="lp-container lp-footer-mark" aria-hidden="true"><span data-reveal="rise">Synqra</span></div>
      <div className="lp-container lp-footer-base">
        <span>© {new Date().getFullYear()} Synqra. Powered by MULIA.</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}

export function Website() {
  const rootRef = useRef(null);
  useReveal(rootRef);
  useScrollMotion(rootRef);
  useSpotlight(rootRef);
  return (
    <div className="lp-site" ref={rootRef}>
      <a href="#main" className="lp-skip">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <ProductCards />
        <Workflow />
        <Views />
        <Features />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
