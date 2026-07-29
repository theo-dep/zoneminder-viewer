import { useEffect, useRef, useState } from 'preact/hooks';

import type { Monitor } from '@/types/monitor';
import { refreshMonitors } from '@/store/appStore';
import { MonitorCard } from './MonitorCard';
import styles from './MonitorItem.module.css';

interface MonitorItemProps {
  monitor: Monitor;
  /** When provided, the whole card becomes a button opening the monitor. */
  onClick?: (monitor: Monitor) => void;
}

// Used until the real card size is measured (matches the Qt fallback).
const DEFAULT_WIDTH = 640;
const DEFAULT_HEIGHT = 360;

/**
 * Live monitor tile. Browsers render the ZoneMinder MJPEG stream natively in an
 * <img>, so no polling timer is needed. The displayed size is fed back into the
 * stream URL so the server scales frames appropriately.
 */
export function MonitorItem({ monitor, onClick }: MonitorItemProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState({ w: DEFAULT_WIDTH, h: DEFAULT_HEIGHT });

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const src = `${monitor.streamUrl}&scale=50&width=${size.w}px&height=${size.h}px`;
  const interactive = onClick != null;

  return (
    <MonitorCard>
      <img
        ref={imgRef}
        class={styles.video}
        src={src}
        alt={monitor.name}
        // Network error / expired token: re-fetch the monitors (and tokens).
        onError={() => refreshMonitors()}
      />
      <span class={styles.name}>{monitor.name}</span>
      {interactive && (
        <button
          class={styles.hit}
          type="button"
          aria-label={monitor.name}
          onClick={() => onClick?.(monitor)}
        />
      )}
    </MonitorCard>
  );
}
