/**
 * Design tokens for ZoneMinder Viewer.
 *
 * Mirrors the Qt `Theme.qml` singleton so the web app reproduces the exact
 * same colors, typography and spacing. The matching CSS custom properties are
 * declared in `globals.css` (`:root`) — keep both in sync.
 */
export const theme = {
  // Colors - Base
  background: '#2C3035', // page / window background
  surface: '#232830', // cards, header, form, drawer
  surfaceAlt: '#292E38', // text field background
  surfaceHover: '#323840', // pressed state of non-accent buttons
  text: '#E3E5E8', // primary text
  white: '#ffffff', // button labels, monitor name overlay
  muted: '#8FA3AE', // secondary text / placeholder
  line: '#C5CDD2', // defined, currently unused
  accent: '#5D8A9E', // primary action color
  accentHover: '#6FA0B5', // hover on accent
  disable: '#757575', // disabled button, placeholder text

  // Derived accent shades (Qt.darker / Qt.lighter equivalents)
  accentDown: '#517889', // darker(accent, 1.15) — pressed accent button
  accentDown20: '#4E7384', // darker(accent, 1.2) — refresh pressed
  accentHoverLight: '#7AB0C7', // lighter(accentHover, 1.1) — refresh hover

  // Colors - Alert
  rose: '#C98E93', // logout outline (rest)
  roseDown: '#B57A7F', // logout outline (pressed)

  // Colors - Semantic
  error: '#c0392b', // login error message
  success: '#27ae60',
  warning: '#ffc107',
  info: '#17a2b8',

  // Alpha tints
  mutedBg: 'rgba(93, 163, 174, 0.15)', // borders, separators
  overlay: 'rgba(0, 0, 0, 0.45)', // modal scrim

  // Typography
  fontSans: "'DM Sans Variable', sans-serif",
  fontSerif: "'Lora Variable', serif",
  fontSizeSmall: '12px',
  fontSizeBody: '14px',
  fontSizeMedium: '16px',
  fontSizeLarge: '22px',
  fontSizeTitle: '28px',

  // Layout
  radiusSmall: '6px',
  radius: '10px',
  radiusLarge: '16px',
  spacingTight: '6px',
  spacing: '12px',
  spacingLarge: '20px',
  spacingHuge: '32px',

  // Breakpoints
  mobileBreakpoint: 640,
} as const;

export type Theme = typeof theme;
