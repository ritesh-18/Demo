import './globals.css';

export const metadata = {
  title: 'Expense Ledger',
  description: 'A full-stack Next.js expense tracker backed by Supabase.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
