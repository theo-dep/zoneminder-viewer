import type { LoginResponse, MonitorsResponse } from '@/types/api';
import type { Monitor } from '@/types/monitor';

/** Error carrying the HTTP status code (when there is one). */
export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Token bundle returned by `login` and `refreshAccessToken`. */
export interface TokenResult {
  accessToken: string;
  refreshToken: string;
  /** Seconds before the access token expires. */
  accessTokenExpires?: number;
  /** Seconds before the refresh token expires. */
  refreshTokenExpires?: number;
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

function toTokenResult(data: LoginResponse): TokenResult {
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? '',
    accessTokenExpires: data.access_token_expires,
    refreshTokenExpires: data.refresh_token_expires,
  };
}

/**
 * Authenticates against a ZoneMinder server.
 *
 * - Success: the JSON response contains `access_token`.
 * - Server failure: the JSON response contains `message` but no token.
 * - Network failure: the request itself fails.
 */
export async function login(
  url: string,
  username: string,
  password: string,
  signal?: AbortSignal,
): Promise<TokenResult> {
  return postLogin(url, new URLSearchParams({ user: username, pass: password }), signal);
}

/**
 * Refreshes the access token using the refresh token. Uses the same endpoint
 * as `login` but sends `token={refreshToken}` as the body.
 */
export async function refreshAccessToken(
  baseUrl: string,
  refreshToken: string,
  signal?: AbortSignal,
): Promise<TokenResult> {
  return postLogin(baseUrl, new URLSearchParams({ token: refreshToken }), signal);
}

async function postLogin(
  url: string,
  body: URLSearchParams,
  signal?: AbortSignal,
): Promise<TokenResult> {
  let response: Response;
  try {
    response = await fetch(`${url}/api/host/login.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal,
    });
  } catch (err) {
    throw new Error('Network error: ' + errorMessage(err), { cause: err });
  }

  let data: LoginResponse;
  try {
    data = (await response.json()) as LoginResponse;
  } catch (err) {
    throw new Error('Network error: ' + errorMessage(err), { cause: err });
  }

  if (data && data.access_token) {
    return toTokenResult(data);
  }
  throw new Error('Fail to connect: ' + (data?.message ?? 'unknown error'));
}

/**
 * Fetches the list of monitors and builds their stream / snapshot URLs.
 * Throws an {@link ApiError} carrying the HTTP status on failure, so the
 * caller can react to 401/403 by refreshing the token.
 */
export async function fetchMonitors(
  baseUrl: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Monitor[]> {
  let response: Response;
  try {
    const url = `${baseUrl}/api/monitors.json?token=${encodeURIComponent(accessToken)}`;
    response = await fetch(url, { signal });
  } catch (err) {
    throw new ApiError('Cannot fetch monitors: ' + errorMessage(err));
  }

  if (!response.ok) {
    throw new ApiError('Cannot fetch monitors: HTTP ' + response.status, response.status);
  }

  let data: MonitorsResponse;
  try {
    data = (await response.json()) as MonitorsResponse;
  } catch (err) {
    throw new ApiError('Cannot fetch monitors: ' + errorMessage(err));
  }

  const monitors: Monitor[] = (data.monitors ?? []).map((item) => {
    const id = parseInt(item.Monitor.Id, 10);
    return {
      id,
      name: item.Monitor.Name,
      streamUrl: `${baseUrl}/cgi-bin/nph-zms?mode=jpeg&maxfps=5&buffer=1000&monitor=${id}&token=${encodeURIComponent(accessToken)}`,
      snapshotUrl: `${baseUrl}/cgi-bin/nph-zms?mode=single&monitor=${id}&token=${encodeURIComponent(accessToken)}`,
    };
  });

  return monitors;
}
