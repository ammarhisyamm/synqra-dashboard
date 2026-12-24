// Sample workspace for the public demo. Dates are generated relative to
// today so the demo always looks current (due soon, overdue, this sprint).

const DAY = 86400000;
const iso = offset => new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);
const stamp = (offset, hour = 9) => `${iso(offset)} ${String(hour).padStart(2, '0')}:00:00`;

export const DEMO_USER = { id: 'demo-user', name: 'Alex Rivera', email: 'alex@demo.synqra.app', username: 'alex', role: 'super_admin' };

export const DEMO_TEAM = [
  { id: 'demo-user', name: 'Alex Rivera', email: 'alex@demo.synqra.app' },
  { id: 'demo-maya', name: 'Maya Chen', email: 'maya@demo.synqra.app' },
  { id: 'demo-daniel', name: 'Daniel Okafor', email: 'daniel@demo.synqra.app' },
  { id: 'demo-sara', name: 'Sara Lindqvist', email: 'sara@demo.synqra.app' },
  { id: 'demo-rafi', name: 'Rafi Pratama', email: 'rafi@demo.synqra.app' }
];

const P1 = 'demo-acme';
const P2 = 'demo-mobile';
const P3 = 'demo-billing';

function task(n, projectId, title, { stage = 'Planning', status, area = 'Design', priority = 'Major', assignee = 'Alex Rivera', due = null, created = -10, estimate = 3, epic = '', feature = '', labels = [], sprintId = null, meetingId = null, description = '' } = {}) {
  const resolved = stage === 'Completed';
  return {
    id: `demo-task-${n}`, key: `AR-${100 + n}`, title, projectId, area, priority, stage,
    status: status || (resolved ? 'Resolved' : stage === 'Review' || stage === 'Final' ? 'Review' : stage === 'In Progress' ? 'In Progress' : 'Open'),
    assignee, assignees: assignee ? [assignee] : [], due: due === null ? '' : iso(due), startDate: iso(created),
    description, submittedBy: 'Alex Rivera', reporter: 'Alex Rivera', meetingId, estimateHours: estimate,
    epic, feature, sprint: '', labels, parentId: null, itemType: 'task', sprintId,
    createdAt: stamp(created), updatedAt: stamp(resolved ? -1 : -2, 14), archived: 0
  };
}

export function buildDemoWorkspace() {
  const projects = [
    { id: P1, spaceId: null, name: 'Acme Website Redesign', description: 'Marketing site refresh and design system rollout.', accessMode: 'invite', role: 'editor' },
    { id: P2, spaceId: null, name: 'Mobile App Launch', description: 'iOS and Android v1 launch.', accessMode: 'invite', role: 'editor' },
    { id: P3, spaceId: null, name: 'Billing Portal', description: 'Self-serve invoices and plan changes.', accessMode: 'link', role: 'viewer' }
  ];
  const sprints = [
    { id: 'demo-sprint-2', projectId: P1, name: 'Sprint 14', goal: 'Ship the new homepage and pricing page', startDate: iso(-6), endDate: iso(8), status: 'active' },
    { id: 'demo-sprint-1', projectId: P1, name: 'Sprint 13', goal: 'Design tokens and navigation', startDate: iso(-20), endDate: iso(-7), status: 'completed' },
    { id: 'demo-sprint-m1', projectId: P2, name: 'Beta sprint', goal: 'TestFlight build', startDate: iso(-4), endDate: iso(10), status: 'active' }
  ];
  const metadata = [
    { id: 'demo-epic-1', projectId: P1, type: 'epic', name: 'Homepage', parentId: null, color: '#6366f1', status: 'active', archived: 0 },
    { id: 'demo-epic-2', projectId: P1, type: 'epic', name: 'Design system', parentId: null, color: '#0ea5e9', status: 'active', archived: 0 },
    { id: 'demo-epic-3', projectId: P1, type: 'epic', name: 'Pricing', parentId: null, color: '#f59e0b', status: 'active', archived: 0 },
    { id: 'demo-feat-1', projectId: P1, type: 'feature', name: 'Hero section', parentId: 'demo-epic-1', color: null, status: 'active', archived: 0 },
    { id: 'demo-feat-2', projectId: P1, type: 'feature', name: 'Plan comparison table', parentId: 'demo-epic-3', color: null, status: 'active', archived: 0 },
    { id: 'demo-label-1', projectId: P1, type: 'label', name: 'Accessibility', parentId: null, color: '#10b981', status: 'active', archived: 0 },
    { id: 'demo-label-2', projectId: P1, type: 'label', name: 'Copy', parentId: null, color: '#ec4899', status: 'active', archived: 0 },
    { id: 'demo-epic-m1', projectId: P2, type: 'epic', name: 'Onboarding', parentId: null, color: '#8b5cf6', status: 'active', archived: 0 }
  ];
  const meetings = [
    { id: 'demo-meet-1', projectId: P1, title: 'Weekly design sync', date: iso(-2), ai: true, attendees: ['Alex Rivera', 'Maya Chen', 'Sara Lindqvist'], notes: '## Decisions\n- Hero uses the illustrated variant.\n- Pricing page moves to Sprint 14.\n\n## Action items\n- Maya: finalize hero illustration by Friday.\n- Sara: write pricing FAQ copy.\n- Daniel: fix navigation focus order.' },
    { id: 'demo-meet-2', projectId: P1, title: 'Sprint 14 planning', date: iso(-6), ai: false, attendees: ['Alex Rivera', 'Daniel Okafor', 'Maya Chen', 'Rafi Pratama'], notes: 'Sprint goal: ship homepage and pricing.\nCapacity: 4 people, 10 working days.\nRisks: illustration review may slip.' },
    { id: 'demo-meet-3', projectId: P1, title: 'Client review: homepage', date: iso(3), ai: false, attendees: ['Alex Rivera', 'Maya Chen'], notes: '' },
    { id: 'demo-meet-4', projectId: P2, title: 'Beta kickoff', date: iso(-4), ai: false, attendees: ['Alex Rivera', 'Rafi Pratama'], notes: 'TestFlight build target next Friday. Push notifications are out of scope for beta.' }
  ];
  const s = 'demo-sprint-2';
  const reviews = [
    task(1, P1, 'Finalize hero illustration and responsive crops', { stage: 'In Progress', area: 'Design', priority: 'Blocker', assignee: 'Maya Chen', due: 1, epic: 'Homepage', feature: 'Hero section', sprintId: s, meetingId: 'demo-meet-1', estimate: 6, description: 'Deliver desktop, tablet and mobile crops. Export as AVIF and PNG fallback.' }),
    task(2, P1, 'Write pricing page FAQ copy', { stage: 'Review', area: 'Marketing', assignee: 'Sara Lindqvist', due: 2, epic: 'Pricing', labels: ['Copy'], sprintId: s, meetingId: 'demo-meet-1', estimate: 2 }),
    task(3, P1, 'Fix navigation focus order for keyboard users', { stage: 'In Progress', area: 'Engineering', assignee: 'Daniel Okafor', due: -1, labels: ['Accessibility'], sprintId: s, meetingId: 'demo-meet-1', estimate: 3 }),
    task(4, P1, 'Build plan comparison table', { stage: 'Planning', area: 'Engineering', assignee: 'Alex Rivera', due: 5, epic: 'Pricing', feature: 'Plan comparison table', sprintId: s, estimate: 8 }),
    task(5, P1, 'Homepage performance budget under 150 KB', { stage: 'Planning', area: 'Engineering', priority: 'Minor', assignee: 'Rafi Pratama', due: 7, epic: 'Homepage', sprintId: s, estimate: 4 }),
    task(6, P1, 'Approve new color tokens with brand team', { stage: 'Final', area: 'Design', assignee: 'Alex Rivera', due: 0, epic: 'Design system', sprintId: s, estimate: 1 }),
    task(7, P1, 'Testimonial carousel motion spec', { stage: 'Review', area: 'Design', priority: 'Minor', assignee: 'Maya Chen', due: 4, epic: 'Homepage', sprintId: s, estimate: 2 }),
    task(8, P1, 'Set up analytics events for CTA clicks', { stage: 'Completed', area: 'Engineering', assignee: 'Rafi Pratama', due: -3, sprintId: s, estimate: 2, created: -6 }),
    task(9, P1, 'Audit button styles across templates', { stage: 'Completed', area: 'Design', assignee: 'Maya Chen', due: -4, epic: 'Design system', sprintId: s, estimate: 3, created: -6 }),
    task(10, P1, 'Draft launch announcement email', { stage: 'Planning', area: 'Marketing', priority: 'Minor', assignee: 'Sara Lindqvist', due: 9, estimate: 2 }),
    task(11, P1, 'Contrast check on dark footer', { stage: 'In Progress', area: 'Design', assignee: 'Alex Rivera', due: -2, labels: ['Accessibility'], sprintId: s, estimate: 1 }),
    task(12, P1, 'Navigation mega-menu component', { stage: 'Completed', area: 'Engineering', assignee: 'Daniel Okafor', due: -9, epic: 'Design system', sprintId: 'demo-sprint-1', estimate: 6, created: -19 }),
    task(13, P1, 'Typography scale documentation', { stage: 'Completed', area: 'Design', priority: 'Minor', assignee: 'Maya Chen', due: -10, epic: 'Design system', sprintId: 'demo-sprint-1', estimate: 2, created: -19 }),
    task(14, P1, 'Legal review of pricing terms', { stage: 'Planning', area: 'Marketing', priority: 'Blocker', assignee: '', due: 3, epic: 'Pricing', estimate: 1 }),
    task(21, P2, 'Onboarding screens: welcome and permissions', { stage: 'In Progress', area: 'Design', assignee: 'Rafi Pratama', due: 2, epic: 'Onboarding', sprintId: 'demo-sprint-m1', estimate: 5 }),
    task(22, P2, 'TestFlight build pipeline', { stage: 'Review', area: 'Engineering', priority: 'Blocker', assignee: 'Daniel Okafor', due: 1, sprintId: 'demo-sprint-m1', estimate: 4 }),
    task(23, P2, 'App Store screenshots', { stage: 'Planning', area: 'Marketing', priority: 'Minor', assignee: 'Sara Lindqvist', due: 12, estimate: 3 }),
    task(24, P2, 'Crash reporting setup', { stage: 'Completed', area: 'Engineering', assignee: 'Alex Rivera', due: -2, sprintId: 'demo-sprint-m1', estimate: 2, created: -4 }),
    task(31, P3, 'Invoice PDF layout', { stage: 'Review', area: 'Design', assignee: 'Maya Chen', due: 6, estimate: 3 }),
    task(32, P3, 'Plan change proration rules', { stage: 'Planning', area: 'Engineering', assignee: 'Daniel Okafor', due: 14, estimate: 8 })
  ];
  // A couple of archived items so the Archive page has content.
  reviews.push({ ...task(15, P1, 'Old landing page A/B test', { stage: 'Completed', area: 'Marketing', assignee: 'Sara Lindqvist', due: -30, created: -40 }), archived: 1 });
  reviews.push({ ...task(16, P1, 'Deprecated icon set cleanup', { stage: 'Planning', area: 'Design', priority: 'Minor', assignee: 'Maya Chen', created: -35 }), archived: 1 });

  const notifications = [
    { id: 'demo-n1', type: 'commented', title: 'New comment', body: 'Maya Chen commented on AR-101: "Uploaded the tablet crop, mobile is next."', readAt: null, createdAt: stamp(0, 8), reviewId: 'demo-task-1', projectId: P1 },
    { id: 'demo-n2', type: 'updated', title: 'Task updated', body: 'Sara Lindqvist moved AR-102 to Review', readAt: null, createdAt: stamp(-1, 16), reviewId: 'demo-task-2', projectId: P1 },
    { id: 'demo-n3', type: 'member_invited', title: 'Project invitation created', body: 'Alex Rivera invited rafi@demo.synqra.app as editor', readAt: stamp(-2), createdAt: stamp(-3, 11), reviewId: null, projectId: P1 },
    { id: 'demo-n4', type: 'sprint_created', title: 'Sprint created', body: 'Alex Rivera created Sprint 14', readAt: stamp(-5), createdAt: stamp(-6, 10), reviewId: null, projectId: P1 }
  ];
  const details = {
    'demo-task-1': {
      comments: [
        { id: 'demo-c1', body: 'Can we keep the character facing the CTA on mobile too?', createdAt: stamp(-1, 10), name: 'Alex Rivera', email: DEMO_USER.email },
        { id: 'demo-c2', body: 'Uploaded the tablet crop, mobile is next.', createdAt: stamp(0, 8), name: 'Maya Chen', email: 'maya@demo.synqra.app' }
      ],
      subtasks: [
        { id: 'demo-s1', title: 'Desktop crop', completed: true, createdAt: stamp(-3), updatedAt: stamp(-2) },
        { id: 'demo-s2', title: 'Tablet crop', completed: true, createdAt: stamp(-3), updatedAt: stamp(0) },
        { id: 'demo-s3', title: 'Mobile crop', completed: false, createdAt: stamp(-3), updatedAt: stamp(-3) },
        { id: 'demo-s4', title: 'Export AVIF + PNG fallback', completed: false, createdAt: stamp(-3), updatedAt: stamp(-3) }
      ],
      history: [
        { id: 'demo-h2', fromStatus: 'Open', toStatus: 'In Progress', createdAt: stamp(-3, 9), name: 'Maya Chen' },
        { id: 'demo-h1', fromStatus: null, toStatus: 'Open', createdAt: stamp(-10, 9), name: 'Alex Rivera' }
      ]
    }
  };
  return { user: DEMO_USER, team: DEMO_TEAM, projects, sprints, metadata, meetings, reviews, notifications, details, members: [
    { id: 'demo-m1', projectId: P1, email: 'maya@demo.synqra.app', role: 'editor', status: 'accepted', createdAt: stamp(-30) },
    { id: 'demo-m2', projectId: P1, email: 'daniel@demo.synqra.app', role: 'editor', status: 'accepted', createdAt: stamp(-30) },
    { id: 'demo-m3', projectId: P1, email: 'sara@demo.synqra.app', role: 'viewer', status: 'accepted', createdAt: stamp(-25) },
    { id: 'demo-m4', projectId: P1, email: 'rafi@demo.synqra.app', role: 'editor', status: 'invited', createdAt: stamp(-3) }
  ], workflowStatuses: [] };
}
