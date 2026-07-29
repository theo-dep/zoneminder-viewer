import type { ComponentChildren, JSX } from 'preact';
import styles from './MonitorCard.module.css';

interface MonitorCardProps {
  children: ComponentChildren;
  /** CSS aspect-ratio value, e.g. "16 / 9". */
  aspectRatio?: string;
}

/** 16:9 surface card that clips its content and anchors the name overlay. */
export function MonitorCard({ children, aspectRatio = '16 / 9' }: MonitorCardProps) {
  return (
    <div class={styles.card} style={{ aspectRatio } as JSX.CSSProperties}>
      {children}
    </div>
  );
}
