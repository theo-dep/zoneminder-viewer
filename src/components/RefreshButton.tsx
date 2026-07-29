import arrowClockwise from '@/assets/arrow-clockwise.svg';
import { loading } from '@/store/appStore';
import styles from './RefreshButton.module.css';

interface RefreshButtonProps {
  onClick?: () => void;
}

/**
 * Accent circular button. Spins its icon while `loading` is true and ignores
 * clicks during that time (mirrors the Qt RotationAnimator behavior).
 */
export function RefreshButton({ onClick }: RefreshButtonProps) {
  const isLoading = loading.value;
  return (
    <button
      class={styles.button}
      type="button"
      aria-label="Refresh"
      style={{ opacity: isLoading ? 0.75 : 1 }}
      onClick={() => {
        if (!loading.value) onClick?.();
      }}
    >
      <img
        class={isLoading ? `${styles.icon} ${styles.spinning}` : styles.icon}
        src={arrowClockwise}
        alt=""
      />
    </button>
  );
}
