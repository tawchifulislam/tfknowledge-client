export default function manifest() {
  return {
    name: 'Thirsty for Knowledge',
    short_name: 'Thirsty',
    description: 'Articles on history and literature.',
    start_url: '/',
    display: 'standalone',
    background_color: '#eef2ee',
    theme_color: '#0a3b2c',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
