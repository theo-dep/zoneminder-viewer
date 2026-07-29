import { useEffect } from 'preact/hooks';

import '@/styles/globals.css';
import { AppRouter } from '@/components/AppRouter';
import { initHistory } from '@/store/appStore';

export function App() {
  // Wire the browser Back button to close an open monitor.
  useEffect(() => {
    initHistory();
  }, []);

  return <AppRouter />;
}
