/**
 * Remembers the user's last setup in this browser, so the app reopens the
 * way they left it. Stored on the user's own device only (localStorage).
 * Nothing goes to any server. Storage can be missing or blocked, so every
 * call is wrapped and the app works without it.
 */
const VIEW_KEY = 'sfmx-elevation-explorer:last-view';
const SECTION_KEY = 'sfmx-elevation-explorer:sections';

/** The last view, in the same form as a share link (without the clicked point). */
export function loadSavedView(): string | null {
  try {
    return window.localStorage.getItem(VIEW_KEY);
  } catch {
    return null;
  }
}

export function saveView(hash: string): void {
  try {
    // Leave out the clicked point: reopening should not fire elevation requests on its own.
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    params.delete('p');
    window.localStorage.setItem(VIEW_KEY, `#${params.toString()}`);
  } catch {
    /* storage unavailable */
  }
}

/** Which panel sections the user left open or rolled up. */
export function loadSections(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SECTION_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveSection(id: string, open: boolean): void {
  try {
    const all = loadSections();
    all[id] = open;
    window.localStorage.setItem(SECTION_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function clearSaved(): void {
  try {
    window.localStorage.removeItem(VIEW_KEY);
    window.localStorage.removeItem(SECTION_KEY);
  } catch {
    /* storage unavailable */
  }
}
