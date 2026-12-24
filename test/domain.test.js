import test from 'node:test';
import assert from 'node:assert/strict';
import { statusFor, workflowPatch } from '../src/lib/status.js';
import { isOverdue, portfolioProjects, sprintStats, statusCounts, taskOverview, teamWorkload } from '../src/lib/reports.js';
import { dateLabel, slashDate, parseDate, localToday } from '../src/lib/dates.js';
import { isAssignedTo, makeHistoryModel, loadData } from '../src/lib/helpers.js';
import { calendarDate, dateRange } from '../worker/validation.js';
import { readBody } from '../worker/utils.js';
import { normalizeReview } from '../worker/reviews.js';

const today = '2026-09-10';
const reviews = [
  { id: '1', projectId: 'p1', stage: 'Completed', status: 'Resolved', priority: 'Minor', assignee: 'Hisyam', due: '2026-09-08', estimateHours: 3, archived: false },
  { id: '2', projectId: 'p1', stage: 'Review', status: 'Review', priority: 'Major', assignee: 'Erlangga', due: '2026-09-09', estimateHours: 5, sprintId: 's1', archived: false },
  { id: '3', projectId: 'p1', stage: 'In Progress', priority: 'Blocker', assignee: 'Hisyam', due: '2026-09-12', estimateHours: 8, sprintId: 's1', archived: false },
  { id: '4', projectId: 'p1', stage: 'Planning', priority: 'Minor', assignee: '', due: '2026-09-01', archived: true }
];

test('status fallback follows the shared workflow definition', () => {
  assert.equal(statusFor({ status: 'Review', stage: 'Planning' }), 'In review');
  assert.equal(statusFor({ stage: 'Completed' }), 'Done');
  assert.equal(statusFor({ status: 'Rejected', stage: 'In Progress' }), 'Done');
  assert.equal(statusFor({ stage: 'Final' }), 'In review');
  assert.equal(statusFor({ stage: 'Planning' }), 'To do');
  assert.equal(statusFor({ stage: 'In Progress', status: 'Open' }), 'In progress');
});

test('each workflow step writes a matching stage and status pair', () => {
  assert.deepEqual(workflowPatch('To do'), { stage: 'Planning', status: 'Open' });
  assert.deepEqual(workflowPatch('In review'), { stage: 'Review', status: 'Review' });
  assert.deepEqual(workflowPatch('Done'), { stage: 'Completed', status: 'Resolved' });
  for (const step of ['To do', 'In progress', 'In review', 'Done']) assert.equal(statusFor(workflowPatch(step)), step);
});

test('overview calculations exclude archived reviews and resolved overdue work', () => {
  assert.equal(isOverdue(reviews[0], today), false);
  assert.equal(isOverdue(reviews[1], today), true);
  assert.deepEqual(taskOverview(reviews, today), { total: 3, done: 1, inProgress: 2, overdue: 1, progress: 1 / 3 });
});

test('portfolio and status reports use the same active task source', () => {
  const projects = portfolioProjects(reviews, [{ id: 'p1', name: 'Synqra' }], 'Synqra', today);
  assert.deepEqual(projects.map(({ tasks, done, overdue }) => ({ tasks, done, overdue })), [{ tasks: 3, done: 1, overdue: 1 }]);
  assert.deepEqual(statusCounts(reviews), [
    { stage: 'In progress', count: 1 },
    { stage: 'In review', count: 1 },
    { stage: 'Done', count: 1 }
  ]);
});

test('sprint and workload calculations stay traceable to active reviews', () => {
  assert.deepEqual(sprintStats(reviews, { id: 's1' }, today), { total: 2, done: 0, overdue: 1, est: 13, doneEst: 0 });
  assert.deepEqual(teamWorkload(reviews), [
    { name: 'Hisyam', tasks: 2, est: 11 },
    { name: 'Erlangga', tasks: 1, est: 5 }
  ]);
});

test('date formatting handles valid and empty values', () => {
  const year = new Date().getFullYear();
  // One date style everywhere: no year for this year, year added otherwise.
  assert.equal(dateLabel(`${year}-09-10`), 'Sep 10');
  assert.equal(dateLabel(`${year + 1}-01-02`), `Jan 2, ${year + 1}`);
  assert.equal(slashDate(`${year}-09-10`), 'Sep 10');
  assert.equal(slashDate(''), '—');
});

test('SQLite timestamps are UTC and calendar dates stay local', () => {
  assert.equal(parseDate('2026-10-01 02:38:00').toISOString(), '2026-10-01T02:38:00.000Z');
  assert.equal(parseDate('invalid'), null);
  assert.equal(localToday(new Date(2026, 9, 1, 0, 5)), '2026-10-01');
});

test('assignment matches primary and secondary assignees, without treating unassigned as mine', () => {
  const user = { id: 'u1', name: 'QA User', email: 'qa@example.test' };
  assert.equal(isAssignedTo({ assignee: ' QA USER ' }, user), true);
  assert.equal(isAssignedTo({ assignees: ['qa@example.test'] }, user), true);
  assert.equal(isAssignedTo({ assignee: '' }, user), false);
});

test('status history distinguishes waiting from active elapsed time', () => {
  const history = [
    { toStatus: 'Open', createdAt: '2026-10-01 00:00:00' },
    { fromStatus: 'Open', toStatus: 'In Progress', createdAt: '2026-10-01 01:00:00' },
    { fromStatus: 'In Progress', toStatus: 'Resolved', createdAt: '2026-10-01 02:00:00' }
  ];
  const model = makeHistoryModel(history, 'Resolved', history[0].createdAt, Date.parse('2026-10-01T03:00:00Z'));
  assert.equal(model.totals.Open, 60);
  assert.equal(model.activeMinutes, 60);
  assert.equal(model.timeline[0].from, 'Created');
});

test('clearing all assignees also clears the primary assignee', () => {
  const patch = normalizeReview({ assignees: [] }, true);
  assert.equal(patch.assignee, '');
  assert.equal(patch.assignees, '[]');
  assert.equal(normalizeReview({ assignees: ['QA User'] }, true).assignee, 'QA User');
});

test('estimate API rejects invalid hours and preserves explicit zero/clear', () => {
  assert.throws(() => normalizeReview({ estimateHours: -1 }, true), /Estimate/);
  assert.throws(() => normalizeReview({ estimateHours: 'invalid' }, true), /Estimate/);
  assert.equal(normalizeReview({ estimateHours: 0 }, true).estimate_hours, 0);
  assert.equal(normalizeReview({ estimateHours: null }, true).estimate_hours, null);
});

test('calendar validation rejects impossible dates and inverted ranges', () => {
  assert.equal(calendarDate('2024-02-29'), '2024-02-29');
  for (const value of ['2026-02-29', '2026-04-31', '2026-13-01', 'invalid', 123]) assert.throws(() => calendarDate(value), /Invalid/);
  assert.equal(calendarDate(''), null);
  assert.throws(() => calendarDate('', 'Meeting date', true), /required/);
  assert.throws(() => dateRange('2026-10-08', '2026-10-07'), /on or after/);
  assert.doesNotThrow(() => dateRange('2026-10-08', '2026-10-08'));
});

test('JSON bodies must be objects, not null, arrays or primitives', async () => {
  for (const body of ['null', '[]', '"text"', '12', '{']) assert.equal(await readBody(new Request('https://example.test', { method: 'POST', body })), null);
  assert.deepEqual(await readBody(new Request('https://example.test', { method: 'POST', body: '{"title":"QA"}' })), { title: 'QA' });
});

test('workspace starts empty without reading account-shared browser cache', () => {
  assert.deepEqual(loadData().reviews, []);
  assert.deepEqual(loadData().projects, []);
  assert.equal(loadData().project, null);
});

test('review normalization rejects invalid bodies and impossible dates', () => {
  for (const body of [null, [], 'text']) assert.throws(() => normalizeReview(body, true));
  assert.throws(() => normalizeReview({ due: '2026-02-30' }, true), /Invalid/);
  assert.throws(() => normalizeReview({ startDate: '2026-10-08', due: '2026-10-07' }, true), /on or after/);
});
