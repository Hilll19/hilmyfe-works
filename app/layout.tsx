import type { Metadata } from 'next';
import './globals.css';
import './yard.css';
import './portfolio.css';

export const metadata: Metadata = {
  title: 'Hilmy Febrian — SAP Manufacturing Integration, MES & OEE',
  description: 'Automotive manufacturing systems built by Hilmy Febrian: SAP ECC integration, live OEE monitoring, Kanban label printing, procurement, and warehouse operations.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
