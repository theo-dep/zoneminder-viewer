/**
 * Returns the number of grid columns for a given container width.
 * Mirrors `Theme.columnsForWidth` from the Qt app.
 */
export function columnsForWidth(width: number): number {
  if (width < 640) return 1;
  if (width < 960) return 2;
  if (width < 1280) return 3;
  return 4;
}
