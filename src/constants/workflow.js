import { Check, CheckCircle as CheckCircle2, Circle as CircleDot, ClipboardText as ClipboardList, Eye, Flag, FlagCheckered, HourglassMedium, ListChecks, ChatCircle as MessageCircle, CursorClick as MousePointer2, SealCheck, Target } from '@phosphor-icons/react';

export const STORAGE_KEY = 'synqra-dashboard-v1';
export const AREAS = ['Design', 'Engineering', 'Marketing'];
// One workflow for every task. The database still stores the older stage + status
// pair, so each step maps to the pair it writes (see lib/status.js).
export const WORKFLOW = [
  { label: 'To do', stage: 'Planning', status: 'Open' },
  { label: 'In progress', stage: 'In Progress', status: 'In Progress' },
  { label: 'In review', stage: 'Review', status: 'Review' },
  { label: 'Done', stage: 'Completed', status: 'Resolved' }
];
export const STAGES = WORKFLOW.map(step => step.label);
export const PRIORITIES = ['Blocker', 'Major', 'Minor'];
export const STATUS_OPTIONS = STAGES;
export const STAGE_ICONS = [ListChecks, HourglassMedium, Eye, SealCheck];
export const STAGE_TINTS = ['slate', 'sky', 'violet', 'emerald'];
export const STAGE_META = [
  { name: 'Planning', Icon: ListChecks, color: '#718199' },
  { name: 'Review', Icon: MessageCircle, color: '#526784' },
  { name: 'In Progress', Icon: MousePointer2, color: '#33445e' },
  { name: 'Final', Icon: Flag, color: '#111b30' },
  { name: 'Completed', Icon: CheckCircle2, color: '#248764' }
];
export const PROJECTS = ['Omnichannel', 'Kaizen Project', 'Billing Portal', 'Onboarding Revamp', 'Test ER'];
