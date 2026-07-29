import styles from './EmptyState.module.css';

interface EmptyStateProps {
  title: string;
  message: string;
}

/** Centered title + message shown when there is nothing to display. */
export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div class={styles.root}>
      <h2 class={styles.title}>{title}</h2>
      <p class={styles.message}>{message}</p>
    </div>
  );
}
