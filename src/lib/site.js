export const SITE_NAME = 'Thirsty for Knowledge';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://tfknowledge.vercel.app'
).replace(/\/+$/, '');

// What readers see as the author of articles written by the site owner.
// Change this one word to rename it everywhere ("Editor", "Staff", "Our desk"...).
export const EDITOR_LABEL = 'Editor';
