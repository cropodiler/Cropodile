import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cropodile — Free Private Online Image Tools',
  description:
    'Crop, resize, compress to target KB, strip EXIF GPS metadata, and generate favicons 100% in your browser. Files never leave your device.',
  openGraph: {
    title: 'Cropodile — Free Private Online Image Tools',
    description:
      'Crop, resize, compress to target KB, strip EXIF GPS metadata, and generate favicons 100% in your browser. Files never leave your device.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cropodile — Free Private Online Image Tools',
    description:
      'Crop, resize, compress to target KB, strip EXIF GPS metadata, and generate favicons 100% in your browser. Files never leave your device.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
