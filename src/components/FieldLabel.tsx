import type { ComponentChildren } from 'preact';
import styles from './FieldLabel.module.css';

interface FieldLabelProps {
  children: ComponentChildren;
  htmlFor?: string;
}

/** Small muted form label. */
export function FieldLabel({ children, htmlFor }: FieldLabelProps) {
  return (
    <label class={styles.label} for={htmlFor}>
      {children}
    </label>
  );
}
