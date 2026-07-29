/* ==========================================================================
   Persisted authentication session

   Keeps the user logged in across page refreshes and browser restarts by
   storing the active tokens in localStorage. The Qt app relied on QtKeychain
   to re-login from saved credentials; here we persist the tokens directly so
   no password ever needs to be written to disk.

   Security note: the access/refresh tokens live in localStorage and are
   therefore exposed to XSS, the usual trade-off for SPA session persistence.
   No password is ever stored.
   ========================================================================== */

export interface PersistedSession {
  baseUrl: string;
  accessToken: string;
  refreshToken: string;
  /** Non-secret, kept only so the UI can show who is logged in. */
  username: string;
  /** Absolute expiry of the access token (epoch milliseconds). */
  accessTokenExpiresAt: number;
  /** Absolute expiry of the refresh token (epoch milliseconds). */
  refreshTokenExpiresAt: number;
}

const STORAGE_KEY = 'zmv.session';

/** Reads a saved session, or null when none/invalid/unavailable. */
export function loadSession(): PersistedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<PersistedSession>;

    if (
      typeof p.baseUrl === 'string' &&
      p.baseUrl !== '' &&
      typeof p.accessToken === 'string' &&
      p.accessToken !== '' &&
      typeof p.refreshToken === 'string' &&
      p.refreshToken !== '' &&
      typeof p.accessTokenExpiresAt === 'number' &&
      typeof p.refreshTokenExpiresAt === 'number'
    ) {
      return {
        baseUrl: p.baseUrl,
        accessToken: p.accessToken,
        refreshToken: p.refreshToken,
        username: typeof p.username === 'string' ? p.username : '',
        accessTokenExpiresAt: p.accessTokenExpiresAt,
        refreshTokenExpiresAt: p.refreshTokenExpiresAt,
      };
    }
    return null;
  } catch {
    // Storage unavailable (private mode, disabled) or corrupt JSON.
    return null;
  }
}

/** Persists the active session. */
export function saveSession(session: PersistedSession): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage failures (private mode, quota exceeded, disabled).
  }
}

/** Removes any saved session. */
export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
