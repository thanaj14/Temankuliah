import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'temanku.liah',
  description: 'Ruang tracking tugas akhir & riset dengan Google Drive dan Naelza AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
