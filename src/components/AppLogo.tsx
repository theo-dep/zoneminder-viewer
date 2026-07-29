import appIcon from '@/assets/app-icon.svg';
import styles from './AppLogo.module.css';

/** Circular app logo: 128x128 surface disc with an accent border. */
export function AppLogo() {
  return (
    <div class={styles.logo}>
      <img class={styles.image} src={appIcon} alt="ZoneMinder Viewer logo" />
    </div>
  );
}
