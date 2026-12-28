export default function manifest() {
  return {
    name: 'Thirsty for Knowledge',
    short_name: 'Thirsty',
    description: 'A Bangladeshi platform for history, literature, and thoughtful discourse. Publish under your own name, with sources.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f5f1',
    theme_color: '#0a3b2c',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
