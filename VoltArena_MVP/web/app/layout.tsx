import './globals.css';
import Providers from './providers';

export const metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || 'VoltArena',
  description: 'Zero-custody esports wagering'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
