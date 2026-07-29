import checkIcon from '@/assets/check.svg';
import styles from './AppCheckbox.module.css';

interface AppCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/**
 * Custom checkbox with an accent-tinted indicator. The native input is hidden
 * and replaced visually.
 */
export function AppCheckbox({ checked, onChange, label }: AppCheckboxProps) {
  return (
    <label class={styles.root}>
      <input
        type="checkbox"
        class={styles.input}
        checked={checked}
        onChange={(e) => onChange((e.target as HTMLInputElement).checked)}
      />
      <span class={styles.indicator}>
        {checked && <img class={styles.check} src={checkIcon} alt="" />}
      </span>
      <span class={styles.label}>{label}</span>
    </label>
  );
}
