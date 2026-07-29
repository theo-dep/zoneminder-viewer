import type { JSX } from 'preact';
import { useMemo, useState } from 'preact/hooks';

import { AppLogo } from '@/components/AppLogo';
import { FieldLabel } from '@/components/FieldLabel';
import { StyledField } from '@/components/StyledField';
import { AppCheckbox } from '@/components/AppCheckbox';
import { AppButton } from '@/components/AppButton';
import { errorMessage, loading, login } from '@/store/appStore';
import { clearLoginPrefs, loadLoginPrefs, saveLoginPrefs } from '@/store/loginPrefs';
import styles from './LoginView.module.css';

/**
 * Credentials entry screen.
 *
 * The username/password sit in a real <form> with proper autocomplete
 * attributes so the browser (or a password manager) handles saving and
 * pre-filling — the web equivalent of QtKeychain.
 *
 * The Server URL is deliberately kept OUTSIDE that <form>: password managers
 * choose the "username" target from the inputs inside the password's form, and
 * would otherwise fill the username into the (first) URL field. Keeping it out
 * of the form — plus the vendor ignore hints below — prevents that mix-up. The
 * URL is therefore a controlled input, persisted via localStorage when
 * "Remember me" is ticked.
 */
export function LoginView() {
  const prefs = useMemo(loadLoginPrefs, []);
  const [remember, setRemember] = useState(prefs.remember);
  const [url, setUrl] = useState(prefs.url);

  function onSubmit(e: JSX.TargetedSubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const trimmedUrl = url.trim();
    const username = String(data.get('username') ?? '');
    const password = String(data.get('password') ?? '');

    if (remember) {
      saveLoginPrefs(trimmedUrl, username);
    } else {
      clearLoginPrefs();
    }

    void login(trimmedUrl, username, password);
  }

  return (
    <div class={styles.scroll}>
      <div class={styles.center}>
        <div class={styles.column}>
          <div class={styles.brand}>
            <AppLogo />
            <h1 class={styles.title}>ZoneMinder Viewer</h1>
          </div>

          <div class={styles.card}>
            <FieldLabel htmlFor="serverUrl">Server URL</FieldLabel>
            <StyledField
              id="serverUrl"
              type="url"
              name="url"
              value={url}
              onInput={(e) => setUrl(e.currentTarget.value)}
              autoComplete="off"
              inputMode="url"
              autocapitalize="off"
              autocorrect="off"
              placeholder="https://my-zoneminder.com/zm"
              data-1p-ignore="true"
              data-lpignore="true"
              data-form-type="other"
            />

            <form class={styles.credentials} onSubmit={onSubmit}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <StyledField
                id="username"
                type="text"
                name="username"
                autoComplete="username"
                autocapitalize="off"
                placeholder="Username"
                defaultValue={prefs.username}
              />

              <FieldLabel htmlFor="password">Password</FieldLabel>
              <StyledField
                id="password"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Password"
              />

              <AppCheckbox
                checked={remember}
                onChange={setRemember}
                label="Remember server URL and username"
              />

              <div class={styles.spacer} />

              <AppButton type="submit" disabled={loading.value}>
                Sign in
              </AppButton>

              {errorMessage.value !== '' && (
                <p class={styles.error} role="alert">
                  {errorMessage.value}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
