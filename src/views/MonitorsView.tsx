import { useEffect, useRef, useState } from 'preact/hooks';

import { AppHeader } from '@/components/AppHeader';
import { HamburgerButton } from '@/components/HamburgerButton';
import { RefreshButton } from '@/components/RefreshButton';
import { AppDrawer } from '@/components/AppDrawer';
import { OutlineButton } from '@/components/OutlineButton';
import { EmptyState } from '@/components/EmptyState';
import { MonitorItem } from '@/components/MonitorItem';
import { theme } from '@/styles/theme';
import { columnsForWidth } from '@/styles/utils';
import { monitors, openMonitor, refreshMonitors, logout } from '@/store/appStore';
import type { Monitor } from '@/types/monitor';
import styles from './MonitorsView.module.css';

/** The monitor grid: header, side drawer and a responsive grid of tiles. */
export function MonitorsView() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [columns, setColumns] = useState(1);
  const gridRef = useRef<HTMLDivElement>(null);

  // Recompute the column count from the grid's content width (padding excluded,
  // matching the Qt `columnsForWidth(width - 2 * spacing)`).
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setColumns(columnsForWidth(Math.round(width)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const list = monitors.value;
  const empty = list.length === 0;

  return (
    <div class={styles.root}>
      <AppHeader
        title="Monitors"
        leftContent={<HamburgerButton onClick={() => setDrawerOpen(true)} />}
        rightContent={<RefreshButton onClick={() => refreshMonitors()} />}
      />

      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="ZoneMinder Viewer"
        subtitle="Connected"
        footerContent={
          <OutlineButton
            outlineColor={theme.rose}
            outlineDownColor={theme.roseDown}
            onClick={() => {
              setDrawerOpen(false);
              logout();
            }}
          >
            Logout
          </OutlineButton>
        }
      />

      <div class={styles.body}>
        {empty && (
          <div class={styles.emptyWrap}>
            <EmptyState
              title="No monitors found"
              message="Check your ZoneMinder server configuration."
            />
          </div>
        )}

        <div class={styles.scroll} style={{ display: empty ? 'none' : 'block' }}>
          <div
            ref={gridRef}
            class={styles.grid}
            style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
          >
            {list.map((m: Monitor) => (
              <MonitorItem key={m.id} monitor={m} onClick={openMonitor} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
