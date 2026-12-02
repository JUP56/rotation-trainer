/** localStorage that never throws (private mode, quota, sandboxed frames). */
export const lsGet = (k: string): string | null => {
  try { return localStorage.getItem(k); } catch { return null; }
};
/** Returns true only if the value really stuck. */
export const lsSet = (k: string, v: string): boolean => {
  try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; }
};
