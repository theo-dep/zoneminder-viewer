import type { JSX } from 'preact';
import styles from './StyledField.module.css';

/** Full set of attributes valid on a native <input> (type, placeholder, …). */
type StyledFieldProps = JSX.IntrinsicElements['input'];

/** Themed text input. Forwards every native attribute (name, autocomplete, …). */
export function StyledField({ class: cls, ...rest }: StyledFieldProps) {
  return <input class={cls ? `${styles.field} ${cls}` : styles.field} {...rest} />;
}
