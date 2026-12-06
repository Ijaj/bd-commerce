// Pre-v2 names kept for existing callers. v2 names follow.
const PATHS = {
  phone:
    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  chevR: '<path d="m9 5 7 7-7 7"/>',
  chevL: '<path d="m15 5-7 7 7 7"/>',
  chevD: '<path d="m5 9 7 7 7-7"/>',
  pkg: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  undo: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="m8 5-4 4 4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
  /* v2 icons (L0, from shop-v2 boards: UI set + category glyphs `g-*`; g-phone is `smartphone`). */
  apple:
    '<path d="M12 7c-1.5-1.3-6.5-2-7 3.5-.4 4.6 3 10 5.5 10 .8 0 1-.4 1.5-.4s.7.4 1.5.4c2.5 0 5.9-5.4 5.5-10C18.5 5 13.5 5.7 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  baby: '<circle cx="12" cy="7.5" r="3.5"/><path d="M6 21v-3a6 6 0 0 1 12 0v3"/>',
  beauty: '<path d="M9.5 10h5v10.5h-5z"/><path d="M10.5 10V5.5l3-2V10M8.5 14h7"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  bottle:
    '<path d="M10 2.5h4v3l1.5 2.5v12.5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V8L10 5.5z"/><path d="M8.5 12h7"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17" cy="20.5" r="1.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  cod: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  facebook:
    '<path d="M14 8h3V4.5h-3a4 4 0 0 0-4 4V11H7v3.5h3V21h3.5v-6.5H17l.5-3.5h-4V8.5A.5.5 0 0 1 14 8z"/>',
  filter:
    '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  headphones:
    '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  heart:
    '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.6 0 5.7 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  home: '<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
  instagram:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8"/>',
  inverter:
    '<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M8 6V4h8v2M12.8 9.5 10 13.2h4L11.2 17"/>',
  iron: '<path d="M3.5 17.5h17c0-5-3-9-8-9H9.5"/><path d="M6.5 8.5h7M3.5 17.5l1-4h9"/>',
  kettle:
    '<path d="M6 9h10l1.5 11h-13z"/><path d="M8 9V7a3 3 0 0 1 6 0v2M17 11h1.5a2 2 0 0 1 0 4H17"/>',
  laptop:
    '<rect x="4.5" y="5" width="15" height="10" rx="1.4"/><path d="M2.5 18.5h19l-1.5-3.5H4z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  location:
    '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  minus: '<path d="M5 12h14"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  package:
    '<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6" r="1.8"/><circle cx="14.5" cy="6" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 12c-3 0-5.5 3.5-5.5 6 0 1.8 1.5 2.5 3 2l2.5-.8 2.5.8c1.5.5 3-.2 3-2 0-2.5-2.5-6-5.5-6z"/>',
  'phone-call':
    '<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pot: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M4 10h16M8 10a4 4 0 0 1 8 0M12 4.5V6"/>',
  return: '<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="m8 5-4 4 4 4"/>',
  ruler: '<path d="M3 15.5 15.5 3l5.5 5.5L8.5 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>',
  saree: '<path d="M9 3h6l-1 4 4.5 14h-13L10 7z"/><path d="M10 7c2.2 2 4.4 5.5 8.5 14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  share:
    '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
  shield:
    '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  shirt: '<path d="M9 3h6l4.5 3-1.6 4.2-2-.9V21H8.1V9.3l-2 .9L4.5 6z"/><path d="M12 3v6.5"/>',
  smartphone:
    '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 5h3M11 18.5h2"/>',
  sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12.5a2 2 0 0 1 4 0V15h10v-2.5a2 2 0 1 1 4 0V18H3zM5 18v2M19 18v2"/>',
  solar: '<path d="M5 6h14l2 9H3z"/><path d="M4 10.5h16M9.5 6l-.8 9M14.5 6l.8 9M12 15v5M8 20h8"/>',
  sparkle:
    '<path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.2 4.3 5 4.5"/>',
  truck:
    '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  tv: '<rect x="2.5" y="4.5" width="19" height="12.5" rx="1.6"/><path d="M8 20.5h8M12 17v3.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
  verified:
    '<path d="m12 2.5 2.4 1.8 3-.1.9 2.9 2.4 1.8-.9 2.8.9 2.9-2.4 1.8-.9 2.8-3-.1-2.4 1.9-2.4-1.9-3 .1-.9-2.8-2.4-1.8.9-2.9-.9-2.8 2.4-1.8.9-2.9 3 .1z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  warning: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
  watch:
    '<circle cx="12" cy="12" r="5.5"/><path d="M9 6.8 9.7 3h4.6l.7 3.8M9 17.2l.7 3.8h4.6l.7-3.8M12 9.5V12l1.5 1"/>',
  whatsapp:
    '<path d="M4 20l1.3-3.9A8 8 0 1 1 8.1 19z"/><path d="M9 9.5c0 2.8 2.7 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.5 5 2.5-5 2.5z"/>',
} as const;

export type IconName = keyof typeof PATHS;

/** Inline SVG icon (stroke style from the approved mockups). Decorative: pair with a text label. */
export function Icon({
  name,
  size = 20,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: static, trusted path data above
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}
