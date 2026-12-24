/** Join class names, skipping falsy values: cx(s.card, on && s.isOn). */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
