import type { ComponentChildren, JSX } from 'preact';
import styles from './AppButton.module.css';

interface AppButtonProps {
  children: ComponentChildren;
  onClick?: (e: JSX.TargetedMouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

/** Primary, full-width action button. */
export function AppButton({
  children,
  onClick,
  disabled = false,
  type = 'button',
}: AppButtonProps) {
  return (
    <button class={styles.button} type={type} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
