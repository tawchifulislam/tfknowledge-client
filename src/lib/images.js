const isCloudinary = url =>
  typeof url === 'string' &&
  url.includes('res.cloudinary.com') &&
  url.includes('/upload/');

// Cloudinary resizes and picks the best format (AVIF/WebP) for each phone.
// A 4000px camera photo becomes a ~60 KB image instead of several MB.
export function cdnImage(url, { w = 800 } = {}) {
  if (!isCloudinary(url)) return url;
  // only touch URLs that have not been given a transformation yet
  return url.replace(/\/upload\/(v\d+\/)/, `/upload/f_auto,q_auto,w_${w},c_limit/$1`);
}

export function cdnSrcSet(url, widths = [400, 640, 960, 1280]) {
  if (!isCloudinary(url)) return undefined;
  return widths.map(w => `${cdnImage(url, { w })} ${w}w`).join(', ');
}

// Images inside an article are optimised the same way.
export function optimizeContentImages(html) {
  if (!html) return '';
  return html.replace(
    /(<img\b[^>]*?\ssrc=")(https:\/\/res\.cloudinary\.com\/[^"]*?\/upload\/)(v\d+\/[^"]*")/g,
    '$1$2f_auto,q_auto,w_1200,c_limit/$3',
  );
}
