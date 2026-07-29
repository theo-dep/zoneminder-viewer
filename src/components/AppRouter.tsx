import { LocationProvider } from 'preact-iso';
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import { LoginView } from '@/views/LoginView';
import { LoaderView } from '@/views/LoaderView';
import { MonitorsView } from '@/views/MonitorsView';
import { MonitorView } from '@/views/MonitorView';
import { isLoggedIn, loading, refreshing, selectedMonitor } from '@/store/appStore';
import styles from './AppRouter.module.css';

type View = 'login' | 'loader' | 'monitors' | 'monitor';
type Transition = 'push' | 'pop' | 'replace';

// Longest enter animation (220ms) plus a small margin, after which the
// outgoing layer can be dropped.
const CLEAR_MS = 240;

/** Maps the global signals to one of the four top-level views. */
function currentView(): View {
  // The full-screen loader is reserved for the initial login/load. An in-app
  // refresh keeps the monitors grid mounted (the RefreshButton spins in place).
  if (loading.value && !refreshing.value) return 'loader';
  if (isLoggedIn.value && selectedMonitor.value) return 'monitor';
  if (isLoggedIn.value) return 'monitors';
  return 'login';
}

/**
 * Mirrors the Qt StackView: opening a monitor is a push, closing it a pop,
 * and switching between login/loader/monitors is a replace.
 */
function transitionFor(from: View, to: View): Transition {
  if (to === 'monitor') return 'push';
  if (from === 'monitor') return 'pop';
  return 'replace';
}

function renderView(view: View): JSX.Element {
  switch (view) {
    case 'login':
      return <LoginView />;
    case 'loader':
      return <LoaderView />;
    case 'monitors':
      return <MonitorsView />;
    case 'monitor':
      return <MonitorView />;
  }
}

const enterClass: Record<Transition, string> = {
  push: styles.pushEnter,
  pop: styles.popEnter,
  replace: styles.replaceEnter,
};

const exitClass: Record<Transition, string> = {
  push: styles.pushExit,
  pop: styles.popExit,
  replace: styles.replaceExit,
};

interface RouterState {
  cur: View;
  prev: View | null;
  type: Transition;
}

/**
 * Signal-driven view switcher with StackView-style enter/exit transitions.
 * During a transition both the outgoing and incoming views are mounted as
 * absolutely-positioned layers; the outgoing one is removed once its animation
 * has finished.
 */
export function AppRouter() {
  const target = currentView();
  const [state, setState] = useState<RouterState>({ cur: target, prev: null, type: 'replace' });

  useEffect(() => {
    setState((s) => {
      if (target === s.cur) return s;
      return { cur: target, prev: s.cur, type: transitionFor(s.cur, target) };
    });
  }, [target]);

  useEffect(() => {
    if (state.prev == null) return undefined;
    const id = setTimeout(() => {
      setState((s) => ({ ...s, prev: null }));
    }, CLEAR_MS);
    return () => clearTimeout(id);
  }, [state.prev, state.cur]);

  const { cur, prev, type } = state;

  return (
    <LocationProvider>
      <div class={styles.root}>
        {prev != null && (
          <div key={prev} class={`${styles.layer} ${exitClass[type]}`}>
            {renderView(prev)}
          </div>
        )}
        <div key={cur} class={prev != null ? `${styles.layer} ${enterClass[type]}` : styles.layer}>
          {renderView(cur)}
        </div>
      </div>
    </LocationProvider>
  );
}
