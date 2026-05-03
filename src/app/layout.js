import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata = {
  title: 'BankrollPro - Betting Bankroll Manager',
  description: 'Kelola bankroll taruhan Anda secara profesional dengan pelacakan, analitik, dan manajemen multi-bankroll.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
