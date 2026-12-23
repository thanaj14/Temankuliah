import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'temanku.liah',
    short_name: 'temanku.liah',
    description: 'Asisten progres tugas akhir, artikel jurnal, bimbingan & Naelza AI (S1–S3)',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6FBF9',
    theme_color: '#6BBF9E',
  };
}
