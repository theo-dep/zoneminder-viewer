import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import styles from './AppDrawer.module.css';

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footerContent?: ComponentChildren;
  children?: ComponentChildren;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal drawer sliding in from the left edge, with a focus trap. */
export function AppDrawer({
  open,
  onClose,
  title,
  subtitle,
  footerContent,
  children,
}: AppDrawerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Toggle `inert` so the off-screen drawer is fully removed from the tab order.
  useEffect(() => {
    if (rootRef.current) rootRef.current.inert = !open;
  }, [open]);

  // Manage focus + body scroll lock.
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
    // Restore focus to whatever opened the drawer.
    previousFocusRef.current?.focus?.();
    return undefined;
  }, [open]);

  function onKeyDown(e: KeyboardEvent) {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;

    const focusables = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!focusables || focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div ref={rootRef} class={open ? `${styles.root} ${styles.open}` : styles.root}>
      <div class={styles.overlay} onClick={onClose} />
      <aside
        ref={panelRef}
        class={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        onKeyDown={onKeyDown}
      >
        <div class={styles.titleBlock}>
          <span class={styles.title}>{title}</span>
          {subtitle != null && subtitle !== '' && <span class={styles.subtitle}>{subtitle}</span>}
        </div>

        <div class={styles.separator} />

        <div class={styles.body}>{children}</div>

        {footerContent != null && <div class={styles.footer}>{footerContent}</div>}
      </aside>
    </div>
  );
}
