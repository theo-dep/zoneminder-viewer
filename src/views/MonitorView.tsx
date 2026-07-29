import { AppHeader } from '@/components/AppHeader';
import { BackButton } from '@/components/BackButton';
import { MonitorItem } from '@/components/MonitorItem';
import { closeMonitor, lastSelectedMonitor, selectedMonitor } from '@/store/appStore';
import styles from './MonitorView.module.css';

/**
 * Full-screen view of a single monitor. Falls back to `lastSelectedMonitor`
 * so it keeps rendering its content during the closing (pop) transition,
 * after `selectedMonitor` has already been cleared.
 */
export function MonitorView() {
  const monitor = selectedMonitor.value ?? lastSelectedMonitor.value;
  if (!monitor) return null;

  return (
    <div class={styles.root}>
      <AppHeader title={monitor.name} leftContent={<BackButton onClick={() => closeMonitor()} />} />
      <div class={styles.body}>
        <MonitorItem monitor={monitor} />
      </div>
    </div>
  );
}
