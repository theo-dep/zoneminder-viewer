import { AppButton } from '@/components/AppButton';
import { cancelLogin } from '@/store/appStore';
import styles from './LoaderView.module.css';

/** Full-screen loading state shown while authenticating / fetching monitors. */
export function LoaderView() {
  return (
    <div class={styles.root}>
      <div class={styles.column}>
        <div class={styles.spinner} role="status" aria-label="Loading" />
        <p class={styles.primary}>Loading&hellip;</p>
        <p class={styles.secondary}>Fetching your monitors</p>
        <div class={styles.spacer} />
        <AppButton onClick={() => cancelLogin()}>Cancel</AppButton>
      </div>
    </div>
  );
}
