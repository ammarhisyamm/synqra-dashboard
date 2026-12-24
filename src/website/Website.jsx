import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Briefcase, CalendarBlank, CaretDown, ChartBar, ChartLineUp, Check, CheckCircle,
  Eye, Flag, HourglassMedium, House, Kanban, LinkSimple, List, ListChecks, LockSimple, NotePencil, Plus,
  SealCheck, Sparkle, Table, Users, X,
} from './icons';
import { prefersReducedMotion, useBars, useCellTrail, useReveal, useScrollMotion } from './motion';

// The landing page uses the dashboard's own tokens (website.css), so the step
// from /website into the app or the demo never changes the visual language.
const APP_URL = '/';
const DEMO_URL = '/demo';

const PRODUCT_MENU = [
  { icon: NotePencil, tint: 'violet', title: 'Meetings', text: 'Templates, notes and AI follow-ups.', href: '#product' },
  { icon: Kanban, tint: 'sky', title: 'Board and timeline', text: 'One workflow, several views.', href: '#views' },
  { icon: Briefcase, tint: 'emerald', title: 'My Work', text: 'Every task assigned to you.', href: '#features' },
  { icon: ChartBar, tint: 'amber', title: 'Reports', text: 'Sprint, workload and portfolio health.', href: '#features' },
];

const NAV = [
  { href: '#product', label: 'How it works' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#faq', label: 'FAQ' },
];

const VIEWS = [
  { id: 'overview', label: 'Overview', icon: House, title: 'Start with what needs you', text: 'Blockers and overdue tasks come first, next to the week’s meetings.' },
  { id: 'board', label: 'Board', icon: Kanban, title: 'Drag work forward', text: 'Drop a card on the next column. Filter by team, epic, feature or label.' },
  { id: 'timeline', label: 'Timeline', icon: CalendarBlank, title: 'See dates before they slip', text: 'Tasks grouped by epic with today marked, so overlaps are obvious.' },
  { id: 'tasks', label: 'All Tasks', icon: Table, title: 'Edit in one table', text: 'Change status and assignee inline, select in bulk, export to CSV.' },
  { id: 'reports', label: 'Reports', icon: ChartLineUp, title: 'Know how the sprint is going', text: 'Burndown, velocity and workload, always from live tasks.' },
];

// Same four steps and colours as the dashboard Board (src/constants/workflow.js).
const STEP_TINT = { 'To do': 'slate', 'In progress': 'sky', 'In review': 'violet', Done: 'emerald' };
const STEP_ICON = { 'To do': ListChecks, 'In progress': HourglassMedium, 'In review': Eye, Done: SealCheck };

const FAQS = [
  { q: 'What is Synqra?', a: 'Synqra is a workspace for small teams that run on meetings. Notes, tasks, boards, timelines and reports live in one place, so every decision from a meeting becomes a tracked task with an owner and a due date.' },
  { q: 'How do meeting notes become tasks?', a: 'Start a meeting from a template and take notes as usual. Synqra suggests the action items, and you review them once, setting assignee, priority and status, before they are created as tasks.' },
  { q: 'What does the workflow look like?', a: 'Every task moves through four steps: To do, In progress, In review and Done. The Board, the task table, My Work and Reports all use these same steps.' },
  { q: 'Can I try it without signing up?', a: 'Yes. The live demo opens a workspace with sample projects, tasks and meetings. Everything you change stays in your own browser, and you can reset it at any time.' },
  { q: 'Can I invite people outside my company?', a: 'Yes. Invite collaborators per project as an editor or a viewer, or share a project by link. Admins manage people and access from one page.' },
  { q: 'Does it work on my phone?', a: 'Yes. The workspace adapts to tablets and phones, so you can check what needs attention or update a task between meetings.' },
];

function Logo() {
  return <img className="lp-logo" src="/site/synqra-logo.png" alt="Synqra" width="132" height="32" />;
}

// White tile, hairline stroke, solid coloured glyph.
function Tile({ icon: Icon, tint, size = 18 }) {
  return <span className={`lp-tile tint-${tint}`}><Icon size={size} weight="fill" /></span>;
}

function Avatar({ initials }) {
  return <span className="lp-avatar">{initials}</span>;
}

function StepPill({ step }) {
  const Icon = STEP_ICON[step];
  return <span className={`lp-step tint-${STEP_TINT[step]}`}><Icon size={13} weight="fill" />{step}</span>;
}

function CellTrail() {
  const ref = useRef(null);
  useCellTrail(ref);
  return <div className="lp-cells" ref={ref} aria-hidden="true" />;
}

/* ---------- Navigation ---------- */

function ProductMenu({ onNavigate }) {
  return (
    <div className="lp-mega" role="menu" aria-label="Product">
      <div className="lp-mega-list">
        {PRODUCT_MENU.map(({ icon, tint, title, text, href }) => (
          <a key={title} role="menuitem" className="lp-mega-item" href={href} onClick={onNavigate}>
            <Tile icon={icon} tint={tint} />
            <span><strong>{title}</strong><small>{text}</small></span>
          </a>
        ))}
      </div>
      <a className="lp-mega-preview" role="menuitem" href={DEMO_URL}>
        <span className="lp-window lp-mega-note">
          <strong>Weekly design sync</strong>
          <span>Daniel fixes the keyboard focus order.</span>
          <span className="lp-mega-task"><StepPill step="To do" /> Fix focus order <Avatar initials="DO" /></span>
        </span>
        <span className="lp-mega-cta">Open the demo workspace <ArrowRight size={14} /></span>
      </a>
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
    // Always attached, so Escape works even in the instant the menu opens.
    const onKey = (event) => { if (event.key === 'Escape') setMenu(false); };
    const onClick = (event) => { if (!menuRef.current?.contains(event.target)) setMenu(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onClick); };
  }, []);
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
            <a key={title} href={href} onClick={close}><Tile icon={Icon} tint={tint} />{title}</a>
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

/* ---------- Hero: scene with a tabbed product window ---------- */

const VIEW_DURATION = 6000;

function Hero() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [pill, setPill] = useState(null);
  const tabsRef = useRef(null);
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setActive((value) => (value + 1) % VIEWS.length), VIEW_DURATION);
    return () => clearTimeout(timer);
  }, [active, auto]);
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabsRef.current?.children[active];
      if (!tab) return;
      setPill({ left: tab.offsetLeft, width: tab.offsetWidth });
      // On phones the bar scrolls sideways, so keep the current tab in view.
      tabsRef.current.scrollTo({ left: tab.offsetLeft - (tabsRef.current.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);
  const choose = (index) => { setAuto(false); setActive(index); };
  const onKeyDown = (event) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (active + move + VIEWS.length) % VIEWS.length;
    choose(next);
    tabsRef.current.children[next].focus();
  };
  const view = VIEWS[active];
  return (
    <section className="lp-hero" id="top">
      <div className="lp-grid" aria-hidden="true" />
      <div className="lp-container lp-hero-copy">
        <a className="lp-chip" href={DEMO_URL} data-reveal>Live demo, no sign-up needed <ArrowRight size={13} /></a>
        <h1 data-reveal style={{ '--i': 1 }}>Turn meeting notes into <span>work your team finishes.</span></h1>
        <p data-reveal style={{ '--i': 2 }}>
          Synqra keeps meetings, tasks, boards and reports in one workspace, so every decision leaves the room with an owner and a date.
        </p>
        <div className="lp-actions" data-reveal style={{ '--i': 3 }}>
          <a className="lp-btn lp-btn-primary lp-btn-lg" href={DEMO_URL}>Try the live demo <ArrowRight size={16} /></a>
          <a className="lp-btn lp-btn-outline lp-btn-lg" href={APP_URL}>Get started free</a>
        </div>
      </div>
      <div className="lp-stage" id="views" data-reveal data-enter style={{ '--i': 4 }}>
        <div className="lp-stage-scene" data-parallax="0.06" aria-hidden="true" />
        <div className="lp-notch">
          <div className="lp-tabs" role="tablist" aria-label="Product views" ref={tabsRef} onKeyDown={onKeyDown}>
            {VIEWS.map(({ id, label, icon: Icon }, index) => (
              <button key={id} id={`view-tab-${id}`} type="button" role="tab" aria-selected={index === active} aria-controls="view-panel" tabIndex={index === active ? 0 : -1} onClick={() => choose(index)}>
                <Icon size={16} weight={index === active ? 'fill' : 'regular'} /> {label}
              </button>
            ))}
            {pill && <span className="lp-tabs-pill" role="presentation" style={{ width: pill.width, transform: `translateX(${pill.left}px)` }} />}
          </div>
        </div>
        <div className="lp-shot" id="view-panel" role="tabpanel" aria-labelledby={`view-tab-${view.id}`}>
          <div className="lp-shot-bar" aria-hidden="true"><i /><i /><i /></div>
          <div className="lp-shot-images">
            {VIEWS.map((item, index) => (
              <img key={item.id} src={`/site/${item.id}.webp`} alt={index === active ? `${item.label} view in Synqra` : ''} aria-hidden={index !== active} className={index === active ? 'is-active' : ''} fetchPriority={index ? 'low' : 'high'} width="2000" height="1250" />
            ))}
          </div>
        </div>
        <div className="lp-caption" key={view.id}><strong>{view.title}</strong><p>{view.text}</p></div>
      </div>
    </section>
  );
}

/* ---------- How it works: sticky heading, morning to dusk ---------- */

const NOTES = [
  { text: 'Pricing table ships before January 2' },
  { text: 'Sara owns the FAQ copy', who: 'SL' },
  { text: 'Rafi keeps the homepage light', who: 'RP' },
];

function NotesDemo() {
  return (
    <div className="lp-window lp-notes">
      <header><Tile icon={NotePencil} tint="violet" size={15} /><strong>Sprint planning</strong></header>
      <h4>Decisions</h4>
      {NOTES.map(({ text, who }) => (
        <p key={text} className={who ? 'is-task' : ''}><span>{text}</span>{who && <em><Sparkle size={12} weight="fill" /> Task <Avatar initials={who} /></em>}</p>
      ))}
    </div>
  );
}

const SUGGESTIONS = [
  { title: 'Write pricing page FAQ copy', who: 'SL' },
  { title: 'Trim the homepage bundle', who: 'RP' },
  { title: 'Book next week’s meeting room', who: 'AR' },
];

function ReviewDemo() {
  const [picked, setPicked] = useState([true, true, false]);
  const [created, setCreated] = useState(false);
  const count = picked.filter(Boolean).length;
  const toggle = (index) => { setCreated(false); setPicked((list) => list.map((value, i) => (i === index ? !value : value))); };
  return (
    <div className="lp-window lp-review">
      <header><Tile icon={Sparkle} tint="sky" size={15} /><strong>Suggested tasks</strong></header>
      {SUGGESTIONS.map(({ title, who }, index) => (
        <button type="button" key={title} className="lp-check-row" aria-pressed={picked[index]} onClick={() => toggle(index)}>
          <span className="lp-check"><Check size={11} weight="bold" /></span><span>{title}</span><Avatar initials={who} />
        </button>
      ))}
      <button type="button" className={`lp-btn lp-btn-primary lp-review-create${created ? ' is-created' : ''}`} disabled={!count} onClick={() => setCreated(true)}>
        {created ? <><CheckCircle size={16} weight="fill" /> Added to the Board</> : count ? `Create ${count} ${count === 1 ? 'task' : 'tasks'}` : 'Pick a task'}
      </button>
    </div>
  );
}

const SPLIT = [['Done', 4], ['In review', 3], ['In progress', 3], ['To do', 4]];

function StatusDemo() {
  const [hot, setHot] = useState(null);
  return (
    <div className="lp-window lp-split" onPointerLeave={() => setHot(null)}>
      <header><Tile icon={ChartBar} tint="emerald" size={15} /><strong>Tasks by status</strong></header>
      <div className="lp-split-bar" aria-hidden="true">
        {SPLIT.map(([label, value]) => <i key={label} className={`tint-${STEP_TINT[label]}${hot && hot !== label ? ' is-dim' : ''}`} style={{ flexGrow: value }} onPointerEnter={() => setHot(label)} />)}
      </div>
      {SPLIT.map(([label, value]) => (
        <div key={label} className={`lp-split-row${hot && hot !== label ? ' is-dim' : ''}`} onPointerEnter={() => setHot(label)}><StepPill step={label} /><b>{value} tasks</b></div>
      ))}
    </div>
  );
}

const STEPS = [
  { scene: 'morning', title: 'Write the meeting', text: 'Start from a template for standups, planning or client reviews, and take notes the way you already do.', Demo: NotesDemo },
  { scene: 'noon', title: 'Pick the follow-ups', text: 'Synqra suggests action items from the notes. Keep the ones that matter and add them as tasks.', Demo: ReviewDemo },
  { scene: 'dusk', title: 'Watch it get done', text: 'Tasks land on the Board and in each person’s My Work. Reports update as cards move.', Demo: StatusDemo },
];

function HowItWorks() {
  return (
    <section className="lp-section lp-how" id="product">
      <div className="lp-container lp-how-grid">
        <div className="lp-how-intro" data-reveal>
          <h2>From the meeting room <span>to done by dusk.</span></h2>
          <p>No copying notes into a tracker afterwards. The meeting is where the work starts.</p>
          <a className="lp-btn lp-btn-outline" href={DEMO_URL}>See it in the demo <ArrowRight size={15} /></a>
        </div>
        <div className="lp-how-steps" data-through>
          {STEPS.map(({ scene, title, text, Demo }) => (
            <article key={title} data-reveal>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="lp-scene"><div className="lp-scene-art" data-parallax="0.05" style={{ backgroundImage: `url(/site/scene-${scene}.webp)` }} aria-hidden="true" /><Demo /></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- One workflow: one task travels across a small board ---------- */

const LANES = [
  {
    label: 'To do', others: [['Draft the launch email', 'SL'], ['Plan the beta survey', 'AR']],
    detail: <blockquote>“Sara owns the FAQ copy.”<small>From the sprint planning notes</small></blockquote>,
  },
  {
    label: 'In progress', others: [['Fix navigation focus order', 'DO'], ['Finalize hero illustration', 'MC']],
    detail: (
      <ul>
        <li className="is-done"><span className="lp-check"><Check size={11} weight="bold" /></span>Collect questions</li>
        <li className="is-done"><span className="lp-check"><Check size={11} weight="bold" /></span>Draft the answers</li>
        <li><span className="lp-check is-empty" />Match the plan names</li>
      </ul>
    ),
  },
  {
    label: 'In review', others: [['Approve new color tokens', 'AR'], ['Testimonial motion spec', 'MC']],
    detail: <div className="lp-travel-comment"><Avatar initials="MC" /><p><strong>Maya Chen</strong>Shorten the refund answer and it’s good to go.</p></div>,
  },
  {
    label: 'Done', others: [['Set up analytics events', 'RP'], ['Audit button styles', 'MC']],
    detail: <div className="lp-travel-done"><CheckCircle size={30} weight="fill" /><p><strong>Closed by Maya Chen</strong>Two days before the due date.</p></div>,
  },
];

function Workflow() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const boardRef = useRef(null);
  const cardRef = useRef(null);
  // The task walks through the board on its own until someone points at a column.
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setActive((value) => (value + 1) % LANES.length), 3200);
    return () => clearTimeout(timer);
  }, [active, auto]);
  useEffect(() => {
    // On phones the board scrolls sideways; follow the task.
    const board = boardRef.current;
    const lane = board.querySelectorAll('.lp-lane')[active];
    if (board.scrollWidth > board.clientWidth) board.scrollTo({ left: lane.offsetLeft - (board.clientWidth - lane.offsetWidth) / 2, behavior: 'smooth' });
    // Lifted and tilted while it travels, like a dragged card.
    if (!prefersReducedMotion()) cardRef.current.animate([{ transform: 'none' }, { transform: 'rotate(2.5deg) scale(1.03)', offset: 0.35 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
  }, [active]);
  const point = (index) => { setAuto(false); setActive(index); };
  return (
    <section className="lp-section lp-section-white" id="workflow">
      <div className="lp-container">
        <div className="lp-head" data-reveal>
          <h2>One workflow, <span>on every view.</span></h2>
          <p>Follow one task from a sentence in a meeting to closed. The Board, the table and the reports all use these steps.</p>
        </div>
        <div className="lp-board-scene" data-reveal>
          <div className="lp-board" ref={boardRef} onPointerLeave={() => setAuto(true)} onBlur={() => setAuto(true)}>
            <div className="lp-lanes" style={{ '--lane': active }}>
              {LANES.map(({ label, others }, index) => {
                const Icon = STEP_ICON[label];
                return (
                  <div key={label} tabIndex={0} role="group" aria-label={label} className={`lp-lane${index === active ? ' is-active' : ''}`} onPointerEnter={() => point(index)} onFocus={() => point(index)}>
                    <div className={`lp-lane-head tint-${STEP_TINT[label]}`}><Icon size={18} weight="fill" /><h3>{label}</h3></div>
                    <div className="lp-lane-cards">
                      {others.map(([title, who]) => <div className="lp-lane-card" key={title}><span>{title}</span><Avatar initials={who} /></div>)}
                    </div>
                  </div>
                );
              })}
              <div className="lp-travel">
                <div className="lp-travel-card" ref={cardRef}>
                  <strong>Write pricing page FAQ copy</strong>
                  <div className="lp-travel-detail" key={active}>{LANES[active].detail}</div>
                  <footer><span><Flag size={14} weight="fill" /> Major</span><span><CalendarBlank size={14} /> Dec 26</span><Avatar initials="SL" /></footer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Features: joined grid with working mini UIs ---------- */

const MY_TASKS = [
  { title: 'Finalize hero illustration', due: 'Dec 25' },
  { title: 'Reply to the client review', due: 'Dec 23', late: true },
  { title: 'Audit button styles', due: 'Dec 29' },
];

function MyWorkDemo() {
  const [done, setDone] = useState([false, false, false]);
  return (
    <div className="lp-window lp-mywork">
      {MY_TASKS.map(({ title, due, late }, index) => (
        <button type="button" key={title} className="lp-check-row" aria-pressed={done[index]} onClick={() => setDone((list) => list.map((value, i) => (i === index ? !value : value)))}>
          <span className="lp-check"><Check size={11} weight="bold" /></span><span>{title}</span><small className={late && !done[index] ? 'is-late' : ''}>{due}</small>
        </button>
      ))}
    </div>
  );
}

const BURN_DAYS = 14;
const BURN = [14, 14, 13, 12, 12, 11, 10];
const burnX = (day) => (day / BURN_DAYS) * 100;
const burnY = (left) => 6 + (1 - left / 14) * 88;
const burnDate = (day) => new Date(2026, 11, 18 + day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function BurndownDemo() {
  const [day, setDay] = useState(BURN.length - 1);
  const onMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const value = Math.round(((event.clientX - rect.left) / rect.width) * BURN_DAYS);
    setDay(Math.min(BURN.length - 1, Math.max(0, value)));
  };
  return (
    <div className="lp-window lp-burn">
      <div className="lp-burn-plot" onPointerMove={onMove} onPointerLeave={() => setDay(BURN.length - 1)} role="img" aria-label="Sprint burndown: 10 of 14 tasks left, slightly behind the ideal line">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="area" d={`M0 100 ${BURN.map((left, i) => `L${burnX(i)} ${burnY(left)}`).join(' ')} L${burnX(BURN.length - 1)} 100 Z`} />
          <path className="ideal" d={`M0 ${burnY(14)} L100 ${burnY(0)}`} />
          <path className="actual" pathLength="1" d={`M${BURN.map((left, i) => `${burnX(i)} ${burnY(left)}`).join(' L')}`} />
        </svg>
        <span className="lp-burn-line" style={{ left: `${burnX(day)}%` }} />
        <span className="lp-burn-dot" style={{ left: `${burnX(day)}%`, top: `${burnY(BURN[day])}%` }} />
        <span className="lp-burn-tip" style={{ left: `${burnX(day)}%`, top: `${burnY(BURN[day])}%` }}><strong>{BURN[day]} tasks left</strong>{burnDate(day)}</span>
      </div>
      <div className="lp-burn-axis" aria-hidden="true"><span>{burnDate(0)}</span><span>{burnDate(7)}</span><span>{burnDate(BURN_DAYS)}</span></div>
    </div>
  );
}

const LOAD = [['Maya Chen', 'MC', 90], ['Daniel Okafor', 'DO', 62], ['Sara Lindqvist', 'SL', 48], ['Rafi Pratama', 'RP', 24]];

function WorkloadDemo() {
  return (
    <div className="lp-window lp-load">
      {LOAD.map(([name, who, load], index) => (
        <div key={name}><Avatar initials={who} /><span>{name}</span><i style={{ '--w': `${load}%`, '--n': index }} className={load > 80 ? 'is-high' : ''} /></div>
      ))}
    </div>
  );
}

function SharingDemo() {
  const [role, setRole] = useState('Editor');
  return (
    <div className="lp-window lp-share">
      <div className="lp-share-person"><Avatar initials="MC" /><span><strong>Maya Chen</strong><small>{role === 'Editor' ? 'Can create and edit tasks' : 'Can browse and filter only'}</small></span></div>
      <div className="lp-role" role="group" aria-label="Role for Maya Chen" data-role={role}>
        {['Editor', 'Viewer'].map((name) => <button type="button" key={name} aria-pressed={role === name} onClick={() => setRole(name)}>{name}</button>)}
      </div>
      <div className="lp-share-link"><LinkSimple size={15} /> Anyone with the link <b>Viewer</b></div>
    </div>
  );
}

const FEATURES = [
  { icon: Briefcase, tint: 'violet', title: 'My Work, for everyone', text: 'Everyone gets their own list, overdue dates in red.', Demo: MyWorkDemo },
  { icon: ChartLineUp, tint: 'sky', title: 'Sprints with real dates', text: 'Plan a sprint, drag tasks in, and compare the burndown with the ideal line as work closes.', Demo: BurndownDemo },
  { icon: Users, tint: 'emerald', title: 'Workload you can balance', text: 'See who is carrying too much before the sprint starts, not after it ends.', Demo: WorkloadDemo },
  { icon: LockSimple, tint: 'amber', title: 'Sharing that stays in control', text: 'Invite editors and viewers per project, or share it by link.', Demo: SharingDemo },
];

function Features() {
  return (
    <section className="lp-section" id="features">
      <div className="lp-container">
        <div className="lp-head" data-reveal>
          <h2>The small things <span>a team checks every day.</span></h2>
        </div>
        <div className="lp-features" data-reveal>
          {FEATURES.map(({ icon, tint, title, text, Demo }) => (
            <article key={title}>
              <CellTrail />
              <div className="lp-feature-demo"><Demo /></div>
              <div className="lp-feature-copy"><Tile icon={icon} tint={tint} /><h3>{title}</h3><p>{text}</p></div>
            </article>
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
          <h2>Before you <span>jump in</span></h2>
          <p>Still curious? The demo is the fastest way to find out.</p>
          <a className="lp-btn lp-btn-outline" href={DEMO_URL}>Open the demo <ArrowUpRight size={15} /></a>
        </div>
        <div className="lp-faq-list">
          {FAQS.map((item, index) => {
            const expanded = open === index;
            return (
              <div className={`lp-faq-item${expanded ? ' is-open' : ''}`} key={item.q}>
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

const CLOSING = [
  ['Set up analytics events', 'RP'], ['Finalize hero illustration', 'MC'], ['Write pricing page FAQ copy', 'SL'],
  ['Fix navigation focus order', 'DO'], ['Approve new color tokens', 'AR'], ['Draft the launch email', 'SL'],
];

function FinalCta() {
  return (
    <section className="lp-section lp-cta-section">
      <div className="lp-cta" data-reveal>
        <div className="lp-cta-scene" data-parallax="0.06" aria-hidden="true" />
        <CellTrail />
        <div className="lp-cta-copy">
          <h2>End the day with the list done.</h2>
          <p>Open a workspace with sample projects, a running sprint and a week of meetings. It takes one click.</p>
          <div className="lp-actions">
            <a className="lp-btn lp-btn-white lp-btn-lg" href={DEMO_URL}>Try the live demo <ArrowRight size={16} /></a>
            <a className="lp-btn lp-btn-glass lp-btn-lg" href={APP_URL}>Create a workspace</a>
          </div>
        </div>
        <div className="lp-closing" aria-hidden="true">
          <div className="lp-closing-track">
            {[...CLOSING, ...CLOSING].map(([title, who], index) => (
              <div className="lp-closing-card" key={index}><span className="lp-check"><Check size={11} weight="bold" /></span><span>{title}</span><Avatar initials={who} /></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const barsRef = useRef(null);
  useBars(barsRef);
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer-top">
        <div className="lp-footer-brand">
          <Logo />
          <p>Meetings, tasks and reports in one workspace.</p>
        </div>
        <div className="lp-footer-cols">
          <div>
            <h4>Product</h4>
            <a href="#product">How it works</a>
            <a href="#workflow">Workflow</a>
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
      <div className="lp-container lp-footer-base">
        <span>© {new Date().getFullYear()} Synqra. Powered by MULIA.</span>
        <a href="#top">Back to top</a>
      </div>
      <canvas className="lp-bars" ref={barsRef} aria-hidden="true" />
    </footer>
  );
}

export function Website() {
  const rootRef = useRef(null);
  useReveal(rootRef);
  useScrollMotion(rootRef);
  return (
    <div className="lp-site" ref={rootRef}>
      <a href="#main" className="lp-skip">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Workflow />
        <Features />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
