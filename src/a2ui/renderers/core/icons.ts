/** One drawn shape of an icon: a path on a 24x24 grid, stroked, and optionally filled. */
export interface IconShape {
  d: string;
  filled?: boolean;
}

const CIRCLE = 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z';
const STAR =
  'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
const HEART =
  'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z';
const SPEAKER = 'M11 5L6 9H2v6h4l5 4z';
const BELL = 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0';
const PHONE =
  'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z';
const CALENDAR =
  'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18';
const LOCK_BODY = 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z';

/**
 * The drawn set behind the Basic Catalog's named icons (line art, 24x24, drawn in the text colour). The catalogue
 * names an icon by meaning, not by glyph, so a project that wants a different icon set replaces this table.
 */
export const ICON_SHAPES: Readonly<Record<string, readonly IconShape[]>> = {
  accountCircle: [{ d: `${CIRCLE}M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.2 19a6 6 0 0 1 11.6 0` }],
  add: [{ d: 'M12 5v14M5 12h14' }],
  arrowBack: [{ d: 'M19 12H5M12 19l-7-7 7-7' }],
  arrowForward: [{ d: 'M5 12h14M12 5l7 7-7 7' }],
  attachFile: [
    {
      d: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
    },
  ],
  calendarToday: [{ d: CALENDAR }],
  call: [{ d: PHONE }],
  camera: [
    {
      d: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    },
  ],
  check: [{ d: 'M20 6L9 17l-5-5' }],
  close: [{ d: 'M18 6L6 18M6 6l12 12' }],
  delete: [
    {
      d: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6',
    },
  ],
  download: [{ d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3' }],
  edit: [{ d: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z' }],
  event: [{ d: `${CALENDAR}M12 14v4M10 16h4` }],
  error: [{ d: `${CIRCLE}M12 8v4M12 16h.01` }],
  fastForward: [{ d: 'M13 19l9-7-9-7zM2 19l9-7-9-7z' }],
  favorite: [{ d: HEART, filled: true }],
  favoriteOff: [{ d: HEART }],
  folder: [{ d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z' }],
  help: [{ d: `${CIRCLE}M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01` }],
  home: [{ d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10' }],
  info: [{ d: `${CIRCLE}M12 16v-4M12 8h.01` }],
  locationOn: [
    { d: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  ],
  lock: [{ d: `${LOCK_BODY}M7 11V7a5 5 0 0 1 10 0v4` }],
  lockOpen: [{ d: `${LOCK_BODY}M7 11V7a5 5 0 0 1 9.9-1` }],
  mail: [
    { d: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6' },
  ],
  menu: [{ d: 'M3 12h18M3 6h18M3 18h18' }],
  moreVert: [{ d: 'M12 5h.01M12 12h.01M12 19h.01' }],
  moreHoriz: [{ d: 'M5 12h.01M12 12h.01M19 12h.01' }],
  notificationsOff: [{ d: `${BELL}M1 1l22 22` }],
  notifications: [{ d: BELL }],
  pause: [{ d: 'M6 4h4v16H6zM14 4h4v16h-4z' }],
  payment: [
    { d: 'M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM1 10h22' },
  ],
  person: [{ d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' }],
  phone: [{ d: PHONE }],
  photo: [
    {
      d: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    },
  ],
  play: [{ d: 'M5 3l14 9-14 9z' }],
  print: [
    {
      d: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
    },
  ],
  refresh: [
    {
      d: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
    },
  ],
  rewind: [{ d: 'M11 19l-9-7 9-7zM22 19l-9-7 9-7z' }],
  search: [{ d: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35' }],
  send: [{ d: 'M22 2L11 13M22 2l-7 20-4-9-9-4z' }],
  settings: [{ d: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6' }],
  share: [{ d: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13' }],
  shoppingCart: [
    {
      d: 'M9 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM20 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6',
    },
  ],
  skipNext: [{ d: 'M5 4l10 8-10 8zM19 5v14' }],
  skipPrevious: [{ d: 'M19 20L9 12l10-8zM5 19V5' }],
  star: [{ d: STAR, filled: true }],
  starHalf: [{ d: STAR }, { d: 'M12 2v15.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z', filled: true }],
  starOff: [{ d: STAR }],
  stop: [{ d: 'M5 5h14v14H5z' }],
  upload: [{ d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12' }],
  visibility: [
    { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  ],
  visibilityOff: [
    {
      d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22',
    },
  ],
  volumeDown: [{ d: `${SPEAKER}M15.54 8.46a5 5 0 0 1 0 7.07` }],
  volumeMute: [{ d: SPEAKER }],
  volumeOff: [{ d: `${SPEAKER}M23 9l-6 6M17 9l6 6` }],
  volumeUp: [{ d: `${SPEAKER}M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07` }],
  warning: [
    {
      d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
    },
  ],
};
