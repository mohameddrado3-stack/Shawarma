export type ValidationResult<T> =
  | { valid: true; value: T }
  | { valid: false; errors: string[] };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requireInteger(value: unknown, label: string, min = 0): string[] {
  return Number.isInteger(value) && typeof value === 'number' && value >= min
    ? []
    : [`${label} must be an integer greater than or equal to ${min}`];
}
