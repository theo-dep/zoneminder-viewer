import arrowLeft from '@/assets/arrow-left.svg';
import styles from './BackButton.module.css';

interface BackButtonProps {
  onClick?: () => void;
}

/** 40x40 icon button with a left arrow. */
export function BackButton({ onClick }: BackButtonProps) {
  return (
    <button class={styles.button} type="button" onClick={onClick} aria-label="Go back">
      <img class={styles.icon} src={arrowLeft} alt="" />
    </button>
  );
}
