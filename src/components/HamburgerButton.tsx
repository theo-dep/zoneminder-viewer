import styles from './HamburgerButton.module.css';

interface HamburgerButtonProps {
  onClick?: () => void;
}

/** 44x44 icon button drawing three bars. */
export function HamburgerButton({ onClick }: HamburgerButtonProps) {
  return (
    <button class={styles.button} type="button" onClick={onClick} aria-label="Open menu">
      <span class={styles.bars}>
        <span class={styles.bar} />
        <span class={styles.bar} />
        <span class={styles.bar} />
      </span>
    </button>
  );
}
