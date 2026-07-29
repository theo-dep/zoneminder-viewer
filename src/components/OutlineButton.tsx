import type { ComponentChildren, JSX } from 'preact';
import { theme } from '@/styles/theme';
import styles from './OutlineButton.module.css';

interface OutlineButtonProps {
  children: ComponentChildren;
  onClick?: (e: JSX.TargetedMouseEvent<HTMLButtonElement>) => void;
  outlineColor?: string;
  outlineDownColor?: string;
}

/** Full-width outlined button. Fills with `outlineColor` on hover/press. */
export function OutlineButton({
  children,
  onClick,
  outlineColor = theme.accent,
  outlineDownColor = theme.accentDown,
}: OutlineButtonProps) {
  return (
    <button
      class={styles.button}
      type="button"
      onClick={onClick}
      style={
        {
          '--outline': outlineColor,
          '--outline-down': outlineDownColor,
        } as JSX.CSSProperties
      }
    >
      {children}
    </button>
  );
}
