/* ==========================================================================
   Persisted login preferences (the web equivalent of QSettings)

   Only the non-secret fields are stored: the server URL and the username.
   The password is intentionally never written here — it is left to the
   browser's own password manager via the <form> autocomplete attributes.
   ========================================================================== */

export interface LoginPrefs {
  remember: boolean;
  url: string;
  username: string;
}

const STORAGE_KEY = 'zmv.loginPrefs';

const EMPTY: LoginPrefs = { remember: false, url: '', username: '' };

/** Reads the saved preferences, falling back to empty defaults. */
export function loadLoginPrefs(): LoginPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<LoginPrefs>;
    return {
      remember: parsed.remember === true,
      url: typeof parsed.url === 'string' ? parsed.url : '',
      username: typeof parsed.username === 'string' ? parsed.username : '',
    };
  } catch {
    // Storage unavailable (private mode, disabled) or corrupt JSON.
    return { ...EMPTY };
  }
}

/** Persists the server URL and username so they survive a page refresh. */
export function saveLoginPrefs(url: string, username: string): void {
  try {
    const data: LoginPrefs = { remember: true, url, username };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage failures (private mode, quota exceeded, disabled).
  }
}

/** Removes any previously saved preferences. */
export function clearLoginPrefs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
