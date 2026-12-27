import type { Metadata } from 'next';
import { Instrument_Serif, Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SLATE — Nocturne Labs Release Tracker',
  description:
    'Editorial release tracker, launch readiness workspace, YouTube promo kit generator, and shareable release pages for Nocturne Labs.',
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('slate_theme_v1');
    var root = document.documentElement;
    if (t === 'light') {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    } else {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen overflow-x-hidden bg-canvas font-sans text-ink antialiased transition-colors duration-300 selection:bg-accent/25 selection:text-ink">
        <div
          className="film-grain pointer-events-none fixed inset-0 z-50 opacity-[0.025] dark:opacity-[0.035]"
          aria-hidden="true"
        />
        {children}
      </body>
    </html>
  );
}
