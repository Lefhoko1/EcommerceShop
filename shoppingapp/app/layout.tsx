import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { ServicesProvider } from '../di/ServicesProvider';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['500', '600'],
});

export const metadata: Metadata = {
  title: {
    default: 'Lumen & Clay — Studio homeware',
    template: '%s · Lumen & Clay',
  },
  description: 'Hand-finished homeware in warm clay and deep teal glazes. Small batches, honest materials.',
};

export const viewport: Viewport = {
  themeColor: '#004B49',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-off">
        <ServicesProvider>{children}</ServicesProvider>
      </body>
    </html>
  );
}
