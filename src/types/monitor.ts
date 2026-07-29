export interface Monitor {
  id: number;
  name: string;
  /** Full MJPEG stream URL with token. */
  streamUrl: string;
  /** Single snapshot (JPEG) URL with token. */
  snapshotUrl: string;
}
