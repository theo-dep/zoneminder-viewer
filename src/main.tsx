import { render } from 'preact';

import '@fontsource-variable/dm-sans';
import '@fontsource-variable/lora';

import { App } from '@/App';
import { restoreSession } from '@/store/appStore';

// Restore any persisted session before the first paint, so a refresh keeps the
// user logged in (shows the loader instead of flashing the login screen).
restoreSession();

render(<App />, document.getElementById('app')!);

// The app has mounted: fade out and remove the bootstrap loader from index.html.
const bootLoader = document.getElementById('app-loader');
if (bootLoader) {
  bootLoader.classList.add('hidden');
  setTimeout(() => bootLoader.remove(), 300);
}
