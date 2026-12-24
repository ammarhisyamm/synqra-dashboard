// In-browser stand-in for the Worker API, used only in demo mode.
// Every /api/* request is answered from a sample workspace kept in this
// browser's localStorage, so the demo never reads or writes real data.
import { buildDemoWorkspace } from './demoData.js';

import { STORE_KEY, FLAG_KEY } from './mode.js';

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved?.version === 1) return saved;
  } catch {}
  return { version: 1, signedIn: true, ...buildDemoWorkspace() };
}

export function installDemoApi() {
  try { sessionStorage.setItem(FLAG_KEY, '1'); } catch {}
  // Keep the address bar on the app root so in-app links stay simple.
  const url = new URL(window.location.href);
  if (url.pathname.replace(/\/+$/, '') === '/demo' || url.searchParams.has('demo')) {
    url.pathname = '/'; url.searchParams.delete('demo');
    window.history.replaceState(null, '', url);
  }
  document.documentElement.classList.add('is-demo');

  let db = load();
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch {} };
  const realFetch = window.fetch.bind(window);

  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const fail = (error, status = 400) => reply({ error }, status);
  const project = id => db.projects.find(item => item.id === id);
  const canEdit = projectId => project(projectId)?.role !== 'viewer';
  const notify = (title, body, extra = {}) => { db.notifications.unshift({ id: uid(), type: 'updated', title, body, readAt: null, createdAt: now(), reviewId: null, projectId: null, ...extra }); };
  const detailsFor = id => (db.details[id] ||= { comments: [], subtasks: [], history: [], activity: [] });

  function bootstrap(requested) {
    const live = db.reviews;
    const byProject = (key) => Object.values(live.filter(r => !r.archived).reduce((acc, r) => {
      const k = `${r.projectId}|${r[key] || (key === 'assignee' ? 'Unassigned' : '')}`;
      (acc[k] ||= { projectId: r.projectId, [key]: r[key] || 'Unassigned', count: 0 }).count += 1; return acc;
    }, {}));
    const current = project(requested) || db.projects[0] || null;
    return {
      project: current ? { ...current, initials: current.name.slice(0, 1).toUpperCase() } : null,
      reviews: live,
      meetings: db.meetings.map(m => ({ ...m, itemCount: live.filter(r => r.meetingId === m.id && !r.archived).length })),
      spaces: [], projects: db.projects, workflowStatuses: db.workflowStatuses, sprints: db.sprints, metadata: db.metadata,
      unreadNotifications: db.notifications.filter(n => !n.readAt).length,
      workload: byProject('assignee'), reportByStatus: byProject('stage')
    };
  }

  function burndown(sprintId) {
    const sprint = db.sprints.find(item => item.id === sprintId);
    if (!sprint) return fail('Sprint not found.', 404);
    const tasks = db.reviews.filter(r => !r.archived && (r.sprintId === sprint.id || r.sprint === sprint.name));
    const done = t => (t.stage === 'Completed' || t.status === 'Resolved') ? t.updatedAt.slice(0, 10) : null;
    const days = [];
    for (let d = new Date(`${sprint.startDate}T12:00:00`); d <= new Date(`${sprint.endDate}T12:00:00`); d.setDate(d.getDate() + 1)) days.push(d.toISOString().slice(0, 10));
    const total = tasks.length;
    return reply({ sprint, total, days: days.map((date, index) => ({
      date,
      remaining: tasks.filter(t => t.createdAt.slice(0, 10) <= date && !(done(t) && done(t) <= date)).length,
      ideal: Math.round((days.length > 1 ? total * (1 - index / (days.length - 1)) : total) * 10) / 10
    })) });
  }

  async function handle(path, method, params, body) {
    let m;
    if (path === '/api/auth/me') return db.signedIn ? reply({ user: db.user }) : fail('Sign in required.', 401);
    if (path === '/api/auth/login' || path === '/api/auth/register') { db.signedIn = true; save(); return reply({ user: db.user }); }
    if (path === '/api/auth/logout') { db.signedIn = false; save(); return reply({ ok: true }); }
    if (!db.signedIn) return fail('Sign in required.', 401);

    if (path === '/api/bootstrap') return reply(bootstrap(params.get('project')));
    if (path === '/api/team') return reply({ team: db.team.map(person => ({ ...person, source: 'user' })) });
    if (path === '/api/spaces') return reply({ spaces: [] });
    if (path === '/api/admin/users' && method === 'GET') return reply({ users: db.team.map((person, index) => ({ ...person, username: person.email.split('@')[0], role: index === 0 ? 'super_admin' : index === 1 ? 'admin' : 'member', createdAt: '2026-09-01 09:00:00' })) });
    if ((m = path.match(/^\/api\/admin\/users\/([\w-]+)$/))) {
      const person = db.team.find(item => item.id === m[1]);
      if (!person) return fail('User not found.', 404);
      if (method === 'DELETE') { db.team = db.team.filter(item => item.id !== m[1]); save(); }
      return reply({ ok: true });
    }
    if (path === '/api/admin/users' && method === 'POST') { const person = { id: uid(), name: body.name, email: body.email }; db.team.push(person); save(); return reply({ ...person, username: body.username, role: body.role || 'member' }, 201); }

    if (path === '/api/notifications') return reply({ notifications: db.notifications.map(n => ({ ...n, read: Boolean(n.readAt) })) });
    if (path === '/api/notifications/read-all') { db.notifications.forEach(n => { n.readAt ||= now(); }); save(); return reply({ ok: true }); }
    if ((m = path.match(/^\/api\/notifications\/([\w-]+)$/))) { const n = db.notifications.find(item => item.id === m[1]); if (n) n.readAt ||= now(); save(); return reply({ ok: true }); }

    if (path === '/api/projects' && method === 'POST') {
      const name = String(body.name || '').trim(); if (!name) return fail('Project name is required.');
      const item = { id: uid(), spaceId: null, name, description: body.description || '', accessMode: body.accessMode || 'invite', role: 'editor' };
      db.projects.push(item); notify('Project created', `${db.user.name} created ${name}`, { projectId: item.id }); save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/projects\/([\w-]+)$/))) {
      if (method === 'DELETE') { db.projects = db.projects.filter(item => item.id !== m[1]); db.reviews = db.reviews.filter(r => r.projectId !== m[1]); save(); return reply({ ok: true }); }
      const item = project(m[1]); if (!item) return fail('Project not found.', 404);
      Object.assign(item, body); save(); return reply({ ok: true });
    }
    if (path === '/api/project-settings') { const item = db.projects[0]; if (method === 'PATCH') Object.assign(item, body); save(); return reply({ name: item.name, description: item.description, accessMode: item.accessMode, initials: item.name[0] }); }
    if (path === '/api/project-members/accept') return reply({ ok: true, projectId: db.projects[0].id });
    if (path === '/api/project-members') {
      const projectId = body?.projectId || params.get('project_id');
      if (method === 'GET') return reply({ members: db.members.filter(item => item.projectId === projectId) });
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Enter a valid email address.');
      const member = { id: uid(), projectId, email, role: body.role, status: 'invited', createdAt: now() };
      db.members.unshift(member); save();
      return reply({ ...member, inviteUrl: `${location.origin}/demo`, emailSent: false, emailReason: 'Demo mode does not send email.' }, 201);
    }
    if ((m = path.match(/^\/api\/project-members\/([\w-]+)$/))) {
      if (method === 'DELETE') db.members = db.members.filter(item => item.id !== m[1]);
      else { const member = db.members.find(item => item.id === m[1]); if (member) member.role = body.role; }
      save(); return reply({ ok: true, role: body?.role });
    }

    if (path === '/api/metadata') {
      if (method === 'GET') return reply({ metadata: db.metadata });
      const item = { id: uid(), projectId: body.projectId, type: body.type, name: String(body.name || '').trim(), parentId: body.parentId || null, color: body.color || null, status: 'active', archived: 0 };
      if (!item.name) return fail('Name is required.');
      db.metadata.push(item); save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/metadata\/([\w-]+)$/))) {
      if (method === 'DELETE') db.metadata = db.metadata.filter(item => item.id !== m[1]);
      else { const item = db.metadata.find(entry => entry.id === m[1]); if (item) { Object.assign(item, body); if ('archived' in body) item.status = body.archived ? 'archived' : 'active'; } }
      save(); return reply({ ok: true });
    }

    if (path === '/api/workflow/statuses') return method === 'GET' ? reply({ statuses: db.workflowStatuses }) : (() => { const item = { id: uid(), projectId: 'default', position: db.workflowStatuses.length, isTerminal: false, ...body }; db.workflowStatuses.push(item); save(); return reply(item, 201); })();
    if ((m = path.match(/^\/api\/workflow\/statuses\/([\w-]+)$/))) {
      if (method === 'DELETE') db.workflowStatuses = db.workflowStatuses.filter(item => item.id !== m[1]);
      else Object.assign(db.workflowStatuses.find(item => item.id === m[1]) || {}, body);
      save(); return reply({ ok: true });
    }
    if (path === '/api/workflow/sprints') {
      if (method === 'GET') return reply({ sprints: db.sprints });
      const name = String(body.name || '').trim(); if (!name) return fail('Sprint name is required.');
      const item = { status: 'planned', goal: '', ...body, id: body.id || uid(), name };
      db.sprints.unshift(item); save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/workflow\/sprints\/([\w-]+)$/))) {
      const item = db.sprints.find(entry => entry.id === m[1]); if (!item) return fail('Sprint not found.', 404);
      Object.assign(item, body); save(); return reply(item);
    }
    if (path === '/api/reports/burndown') return burndown(params.get('sprint_id'));

    if (path === '/api/reviews' && method === 'POST') {
      if (!canEdit(body.projectId)) return fail('Editor access required for this project.', 403);
      const numbers = db.reviews.map(r => Number(/^AR-(\d+)$/.exec(r.key || '')?.[1] || 0));
      const item = { assignees: [], labels: [], archived: 0, status: 'Open', stage: 'Planning', ...body, id: body.id || uid(), key: /^AR-\d+$/.test(body.key || '') ? body.key : `AR-${Math.max(0, ...numbers) + 1}`, createdAt: now(), updatedAt: now(), submittedBy: db.user.name };
      db.reviews.unshift(item);
      detailsFor(item.id).history = [{ id: uid(), fromStatus: null, toStatus: item.status, createdAt: now(), name: db.user.name }];
      detailsFor(item.id).activity = [{ id: uid(), action: 'created', metadata: {}, createdAt: now(), name: db.user.name }];
      notify('Task created', `${db.user.name} created ${item.key}`, { reviewId: item.id, projectId: item.projectId });
      save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)\/details$/))) {
      const review = db.reviews.find(r => r.id === m[1]); if (!review) return fail('Review not found.', 404);
      const d = detailsFor(review.id);
      const meeting = db.meetings.find(item => item.id === review.meetingId) || null;
      return reply({ review, meeting, comments: d.comments, subtasks: d.subtasks, history: [...d.history].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), children: [], attachments: [], activity: d.activity?.length ? d.activity : [{ id: `${review.id}-created`, action: 'created', metadata: {}, createdAt: review.createdAt, name: review.submittedBy || 'Alex Rivera' }] });
    }
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)\/comments$/))) {
      const text = String(body.body || '').trim(); if (!text) return fail('Comment cannot be empty.');
      const comment = { id: uid(), body: text, createdAt: now(), name: db.user.name, email: db.user.email };
      const d = detailsFor(m[1]); d.comments.push(comment); (d.activity ||= []).unshift({ id: uid(), action: 'commented', metadata: {}, createdAt: now(), name: db.user.name });
      save(); return reply(comment, 201);
    }
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)\/subtasks$/))) {
      const title = String(body.title || '').trim(); if (!title) return fail('Subtask title is required.');
      const item = { id: uid(), title, completed: false, createdAt: now(), updatedAt: now() };
      const d = detailsFor(m[1]); d.subtasks.push(item); (d.activity ||= []).unshift({ id: uid(), action: 'subtask_added', metadata: {}, createdAt: now(), name: db.user.name });
      save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)\/subtasks\/([\w-]+)$/))) {
      const d = detailsFor(m[1]);
      if (method === 'DELETE') { d.subtasks = d.subtasks.filter(item => item.id !== m[2]); save(); return reply({ ok: true }); }
      const item = d.subtasks.find(entry => entry.id === m[2]); if (!item) return fail('Subtask not found.', 404);
      Object.assign(item, body, { updatedAt: now() }); save(); return reply(item);
    }
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)\/attachments$/))) return fail('File uploads are turned off in the demo.', 503);
    if ((m = path.match(/^\/api\/reviews\/([\w-]+)$/))) {
      const review = db.reviews.find(r => r.id === m[1]); if (!review) return fail('Review not found.', 404);
      if (!canEdit(review.projectId)) return fail('Editor access required for this project.', 403);
      if (method === 'DELETE') { db.reviews = db.reviews.filter(r => r.id !== m[1]); save(); return reply({ ok: true }); }
      const before = review.status;
      Object.assign(review, body, { updatedAt: now() });
      const d = detailsFor(review.id);
      if (body.status && body.status !== before) d.history.push({ id: uid(), fromStatus: before, toStatus: body.status, createdAt: now(), name: db.user.name });
      (d.activity ||= []).unshift({ id: uid(), action: 'updated', metadata: { fields: Object.keys(body) }, createdAt: now(), name: db.user.name });
      save(); return reply(review);
    }

    if (path === '/api/meetings' && method === 'POST') {
      const title = String(body.title || '').trim(); if (!title || !body.date) return fail('Meeting title and date are required.');
      const item = { notes: '', attendees: [], ai: false, ...body, id: body.id || uid(), title };
      db.meetings.unshift(item); save(); return reply(item, 201);
    }
    if ((m = path.match(/^\/api\/meetings\/([\w-]+)$/))) {
      if (method === 'DELETE') { db.meetings = db.meetings.filter(item => item.id !== m[1]); save(); return reply({ ok: true }); }
      const item = db.meetings.find(entry => entry.id === m[1]); if (!item) return fail('Meeting not found.', 404);
      Object.assign(item, body); save(); return reply(item);
    }
    if (path === '/api/ai/generate') return fail('AI generation is not available in the demo.', 503);
    return fail('Not found.', 404);
  }

  window.fetch = async (input, init = {}) => {
    const target = new URL(typeof input === 'string' ? input : input.url, window.location.origin);
    if (target.origin !== window.location.origin || !target.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = (init.method || 'GET').toUpperCase();
    let body = {};
    if (typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch { body = {}; } }
    // A short delay keeps loading and saving states visible, like the real API.
    await new Promise(resolve => setTimeout(resolve, method === 'GET' ? 120 : 180));
    try { return await handle(target.pathname, method, target.searchParams, body); }
    catch (error) { return fail(error.message || 'Demo request failed.', 500); }
  };
}
