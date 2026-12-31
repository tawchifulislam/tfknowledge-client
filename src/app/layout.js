import {
  Tiro_Bangla,
  Inter,
  Noto_Serif_Bengali,
  Noto_Sans_Bengali,
} from 'next/font/google';
import { Toaster } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import Footer from '@/components/layout/Footer';
import WarmUp from '@/components/layout/WarmUp';
import Curtain from '@/components/layout/Curtain';
import SignInPrompt from '@/components/auth/SignInPrompt';
import NavProgress from '@/components/layout/NavProgress';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

// Display type: Tiro Bangla has a literary, book-like Bengali and a matching Latin.
const tiro = Tiro_Bangla({
  subsets: ['bengali', 'latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-tiro',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  variable: '--font-noto-serif-bn',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-noto-sans-bn',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'A Bangladeshi platform for history, literature, and thoughtful discourse. Publish under your own name, with sources.',
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    locale: 'bn_BD',
  },
  twitter: { card: 'summary_large_image' },
  verification: {
    google: 'XLpyYO33DiPxz57WSmbRNp1cSATk6hBbLztjG2zv-do',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  // never zoom out to fit stray overflow; pinch-zooming in stays possible
  minimumScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#0c1210' },
  ],
};

// Runs before the first paint, so there is no light-to-dark flash.
const initScript = `(function(){try{
var d=document.documentElement,s=localStorage.getItem('tfk-theme');
var dark=s==='dark'||((!s||s==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);
d.dataset.theme=dark?'dark':'light';d.style.colorScheme=dark?'dark':'light';
var r=localStorage.getItem('tfk-reader');if(r)d.dataset.reader=r;
}catch(e){}
try{if(location.pathname==='/'&&!sessionStorage.getItem('tfk-curtain')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.curtain='play';sessionStorage.setItem('tfk-curtain','1');}}catch(e){}})();`;

// runs before the first paint: a Bangla reader never sees the English page first
const languageScript = `;try{if(localStorage.getItem('tfk-ui-lang')==='bn'){var h=document.documentElement;h.lang='bn';h.dataset.i18n='pending'}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${tiro.variable} ${inter.variable} ${notoSerifBengali.variable} ${notoSansBengali.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript + languageScript }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <Curtain />
        <SignInPrompt />
        <NavProgress />
        <WarmUp />
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <BottomNav />
        <Toaster
          position="top-center"
          offset={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
          toastOptions={{
            style: {
              background: 'var(--color-surface)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
              borderRadius: '16px',
              boxShadow: '0 18px 40px -14px rgb(0 0 0 / 0.35)',
              fontSize: '14px',
            },
          }}
        />
      </body>
    </html>
  );
}
