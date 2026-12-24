// Small helpers for demo mode, safe to import from the main bundle.
// The sample data and fake API load only when demo mode is on.

export const STORE_KEY = 'synqra-demo-workspace-v1';
export const FLAG_KEY = 'synqra-demo-mode';

export function isDemoRequested() {
  if (typeof window === 'undefined') return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get('demo') === '0') { try { sessionStorage.removeItem(FLAG_KEY); } catch {} return false; }
  if (url.pathname.replace(/\/+$/, '') === '/demo' || url.searchParams.has('demo')) return true;
  try { return sessionStorage.getItem(FLAG_KEY) === '1'; } catch { return false; }
}

export function exitDemo() {
  try { sessionStorage.removeItem(FLAG_KEY); } catch {}
  window.location.href = '/';
}

export function resetDemo() {
  try { localStorage.removeItem(STORE_KEY); } catch {}
  window.location.reload();
}

