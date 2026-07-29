import { signal } from '@preact/signals';

import * as api from '@/api';
import { ApiError } from '@/api';
import type { Monitor } from '@/types/monitor';
import { clearSession, loadSession, saveSession } from '@/store/session';

/* ==========================================================================
   Global signals (replaces the Qt AppController properties)
   ========================================================================== */

export const isLoggedIn = signal<boolean>(false);
export const loading = signal<boolean>(false);
/**
 * True only during an in-app refresh (header button or a failed stream image),
 * as opposed to the initial login/load. Lets the router keep the monitors grid
 * mounted and spin the RefreshButton in place instead of swapping to the
 * full-screen LoaderView. (Intentional deviation from the Qt original, which
 * shows the loader on every refresh.)
 */
export const refreshing = signal<boolean>(false);
export const errorMessage = signal<string>('');
export const monitors = signal<Monitor[]>([]);
export const selectedMonitor = signal<Monitor | null>(null);

export const baseUrl = signal<string>('');
export const accessToken = signal<string>('');
export const refreshToken = signal<string>('');
/** Kept so the refresh-token timer can perform a full re-login. */
export const savedUsername = signal<string>('');
export const savedPassword = signal<string>('');

export const isCanceling = signal<boolean>(false);

/**
 * Last monitor that was opened. Used so the MonitorView can keep rendering its
 * content during the pop transition, after `selectedMonitor` is cleared.
 */
export const lastSelectedMonitor = signal<Monitor | null>(null);

/* ==========================================================================
   Internal (non-signal) state
   ========================================================================== */

let accessTokenTimer: ReturnType<typeof setTimeout> | null = null;
let refreshTokenTimer: ReturnType<typeof setTimeout> | null = null;
let currentAbort: AbortController | null = null;

/** Absolute token expiry timestamps (epoch ms), mirrored into localStorage. */
let accessTokenExpiresAt = 0;
let refreshTokenExpiresAt = 0;

/** De-dupes concurrent access-token refreshes (timer + 401 retry + restore). */
let refreshInFlight: Promise<void> | null = null;

// Refresh access token 10 min before expiry, refresh token (re-login) 1h before.
const ACCESS_LEAD_SECONDS = 600;
const REFRESH_LEAD_SECONDS = 3600;
const DEFAULT_ACCESS_EXPIRES = 3600; // 60 min
const DEFAULT_REFRESH_EXPIRES = 86400; // 24 h

function abortSignal(): AbortSignal | undefined {
  return currentAbort?.signal;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Mirrors the current in-memory tokens into localStorage. */
function persistCurrentSession(): void {
  saveSession({
    baseUrl: baseUrl.value,
    accessToken: accessToken.value,
    refreshToken: refreshToken.value,
    username: savedUsername.value,
    accessTokenExpiresAt,
    refreshTokenExpiresAt,
  });
}

/* ==========================================================================
   Authentication
   ========================================================================== */

function normalizeUrl(input: string): string {
  const trimmed = input.trim();

  // Matches any scheme (http:, https:, ftp:, etc.), not just "http"
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  // Throws if the URL is genuinely malformed, e.g. "http://" alone
  return new URL(candidate).toString();
}

export async function login(url: string, username: string, password: string): Promise<void> {
  isCanceling.value = false;
  currentAbort = new AbortController();

  loading.value = true;
  errorMessage.value = '';

  try {
    url = normalizeUrl(url);
    const result = await api.login(url, username, password, abortSignal());
    if (isCanceling.value) return;

    baseUrl.value = url;
    accessToken.value = result.accessToken;
    refreshToken.value = result.refreshToken;
    savedUsername.value = username;
    savedPassword.value = password;
    isLoggedIn.value = true;

    const accessExpires = result.accessTokenExpires ?? DEFAULT_ACCESS_EXPIRES;
    const refreshExpires = result.refreshTokenExpires ?? DEFAULT_REFRESH_EXPIRES;
    accessTokenExpiresAt = Date.now() + accessExpires * 1000;
    refreshTokenExpiresAt = Date.now() + refreshExpires * 1000;
    persistCurrentSession();

    startTokenTimers(accessExpires, refreshExpires);

    // Chain straight into fetching the monitors (loading stays true).
    await fetchMonitors();
  } catch (err) {
    if (isCanceling.value) return;
    errorMessage.value = messageOf(err);
    loading.value = false;
  }
}

export function logout(): void {
  stopTokenTimers();
  clearSession();
  accessTokenExpiresAt = 0;
  refreshTokenExpiresAt = 0;
  loading.value = false;
  refreshing.value = false;
  errorMessage.value = '';
  isLoggedIn.value = false;
  monitors.value = [];
  selectedMonitor.value = null;
  accessToken.value = '';
  refreshToken.value = '';
  savedUsername.value = '';
  savedPassword.value = '';
}

export function cancelLogin(): void {
  isCanceling.value = true;
  // Abort any in-flight request (improvement over the original Qt behavior).
  currentAbort?.abort();
  logout();
}

/**
 * Restores a previously persisted session on startup so a page refresh (or a
 * browser restart) keeps the user logged in. Returns true when a session was
 * restored. Must run before the first render to avoid flashing the login view.
 */
export function restoreSession(): boolean {
  const saved = loadSession();
  if (!saved) return false;

  const now = Date.now();
  // A dead refresh token means the session can no longer be revived.
  if (saved.refreshTokenExpiresAt <= now) {
    clearSession();
    return false;
  }

  baseUrl.value = saved.baseUrl;
  accessToken.value = saved.accessToken;
  refreshToken.value = saved.refreshToken;
  savedUsername.value = saved.username;
  accessTokenExpiresAt = saved.accessTokenExpiresAt;
  refreshTokenExpiresAt = saved.refreshTokenExpiresAt;
  isLoggedIn.value = true;

  // Resume the refresh timers with whatever lifetime is left.
  startTokenTimers(
    (saved.accessTokenExpiresAt - now) / 1000,
    (saved.refreshTokenExpiresAt - now) / 1000,
  );

  // Validate the tokens and (re)build the monitor stream URLs. An expired
  // access token is transparently refreshed by fetchMonitors via its 401 path;
  // if the refresh token is rejected too, it logs out.
  void fetchMonitors();
  return true;
}

/* ==========================================================================
   Monitors
   ========================================================================== */

export async function fetchMonitors(): Promise<void> {
  loading.value = true;
  try {
    const list = await api.fetchMonitors(baseUrl.value, accessToken.value, abortSignal());
    if (isCanceling.value) return;
    monitors.value = list;
    errorMessage.value = '';
    loading.value = false;
  } catch (err) {
    if (isCanceling.value) return;

    // On 401/403, try to refresh the access token then retry once.
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      try {
        await doRefreshAccessToken();
      } catch {
        logout();
        return;
      }
      try {
        const list = await api.fetchMonitors(baseUrl.value, accessToken.value, abortSignal());
        if (isCanceling.value) return;
        monitors.value = list;
        errorMessage.value = '';
        loading.value = false;
      } catch {
        logout();
      }
      return;
    }

    errorMessage.value = messageOf(err);
    loading.value = false;
  }
}

export function refreshMonitors(): void {
  // Dedupe overlapping refreshes (the header button is already guarded by
  // `loading`, but a flurry of stream-image errors can call this repeatedly).
  if (refreshing.value) return;
  refreshing.value = true;
  // `fetchMonitors` handles its own errors and never rejects, so `finally`
  // reliably clears the flag.
  void fetchMonitors().finally(() => {
    refreshing.value = false;
  });
}

/* ==========================================================================
   Token refresh
   ========================================================================== */

function doRefreshAccessToken(): Promise<void> {
  // Collapse concurrent refreshes (proactive timer + 401 retry + restore).
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const result = await api.refreshAccessToken(baseUrl.value, refreshToken.value, abortSignal());
      accessToken.value = result.accessToken;
      if (result.refreshToken) refreshToken.value = result.refreshToken;

      const accessExpires = result.accessTokenExpires ?? DEFAULT_ACCESS_EXPIRES;
      accessTokenExpiresAt = Date.now() + accessExpires * 1000;
      if (result.refreshToken && result.refreshTokenExpires) {
        refreshTokenExpiresAt = Date.now() + result.refreshTokenExpires * 1000;
      }
      persistCurrentSession();

      // Restart the access-token timer with the new lifetime.
      startAccessTokenTimer(accessExpires);
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function startAccessTokenTimer(expiresSeconds: number): void {
  if (accessTokenTimer) clearTimeout(accessTokenTimer);
  const delay = Math.max(0, (expiresSeconds - ACCESS_LEAD_SECONDS) * 1000);
  accessTokenTimer = setTimeout(() => {
    doRefreshAccessToken().catch(() => logout());
  }, delay);
}

function startRefreshTokenTimer(expiresSeconds: number): void {
  if (refreshTokenTimer) clearTimeout(refreshTokenTimer);
  const delay = Math.max(0, (expiresSeconds - REFRESH_LEAD_SECONDS) * 1000);
  refreshTokenTimer = setTimeout(() => {
    // The refresh token cannot renew itself indefinitely, so do a full re-login
    // when we still hold the credentials in memory. After a page reload they
    // are gone (never persisted), so end the session cleanly instead.
    if (savedPassword.value) {
      void login(baseUrl.value, savedUsername.value, savedPassword.value);
    } else {
      logout();
    }
  }, delay);
}

function startTokenTimers(accessExpires: number, refreshExpires: number): void {
  startAccessTokenTimer(accessExpires);
  startRefreshTokenTimer(refreshExpires);
}

function stopTokenTimers(): void {
  if (accessTokenTimer) {
    clearTimeout(accessTokenTimer);
    accessTokenTimer = null;
  }
  if (refreshTokenTimer) {
    clearTimeout(refreshTokenTimer);
    refreshTokenTimer = null;
  }
}

/* ==========================================================================
   Navigation history (replaces the Qt StackView push/pop)
   ========================================================================== */

/** Opens a monitor and pushes a fake history entry so Back returns to the grid. */
export function openMonitor(monitor: Monitor): void {
  selectedMonitor.value = monitor;
  lastSelectedMonitor.value = monitor;
  history.pushState(null, '', window.location.href);
}

/** Closes the current monitor by stepping back through history. */
export function closeMonitor(): void {
  if (selectedMonitor.value) {
    history.back();
  }
}

let historyInitialized = false;

/** Wires the browser Back button to clear the selected monitor. */
export function initHistory(): void {
  if (historyInitialized) return;
  historyInitialized = true;
  window.addEventListener('popstate', () => {
    if (selectedMonitor.value) {
      selectedMonitor.value = null;
    }
  });
}
