import { WORKFLOW } from '../constants/workflow.js';

// The single workflow step for a task: To do, In progress, In review or Done.
// Older records can carry any stage + status pair, so status decides when it
// closes the task, otherwise the stage does, then the status.
export function statusFor(review) {
  const stage = review?.stage;
  const status = review?.status;
  if (status === 'Resolved' || status === 'Rejected' || stage === 'Completed') return 'Done';
  if (stage === 'Review' || stage === 'Final') return 'In review';
  if (stage === 'In Progress') return 'In progress';
  if (status === 'Review') return 'In review';
  if (status === 'In Progress') return 'In progress';
  return 'To do';
}

// The stage + status pair to save for a workflow step.
export function workflowPatch(label) {
  const step = WORKFLOW.find(item => item.label === label) || WORKFLOW[0];
  return { stage: step.stage, status: step.status };
}

export const isDone = review => statusFor(review) === 'Done';

// Older status names stored in history rows, shown with the workflow wording.
const LEGACY_LABELS = { Open: 'To do', 'In Progress': 'In progress', Review: 'In review', Resolved: 'Done', Rejected: 'Done' };
export const stepLabel = value => LEGACY_LABELS[value] || value;
