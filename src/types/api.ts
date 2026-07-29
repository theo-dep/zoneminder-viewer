/** Shapes of the JSON responses returned by the ZoneMinder API. */

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  /** Seconds before the access token expires (typically 3600 = 60 min). */
  access_token_expires?: number;
  /** Seconds before the refresh token expires (typically 86400 = 24h). */
  refresh_token_expires?: number;
  message?: string;
}

export interface MonitorData {
  Monitor: {
    Id: string;
    Name: string;
  };
}

export interface MonitorsResponse {
  monitors: MonitorData[];
}
