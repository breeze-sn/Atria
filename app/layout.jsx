import '../src/index.css';

export const metadata = {
  title: 'Atria — Design System Studio',
  description: 'Atria is an open-source workspace for building, managing, and documenting design systems.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e100f',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,400;1,500;1,600&family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
