import type { ComponentChildren } from 'preact';
import styles from './AppHeader.module.css';

interface AppHeaderProps {
  title: string;
  leftContent?: ComponentChildren;
  rightContent?: ComponentChildren;
}

/** Top app bar: optional left slot, ellipsised title, optional right slot. */
export function AppHeader({ title, leftContent, rightContent }: AppHeaderProps) {
  return (
    <header class={styles.header}>
      {leftContent != null && <div class={styles.slot}>{leftContent}</div>}
      <span class={styles.title}>{title}</span>
      {rightContent != null && <div class={styles.slot}>{rightContent}</div>}
    </header>
  );
}
