import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Brunei Football TCG',
    short_name: 'BN Footy TCG',
    description: 'Buy, sell & trade football cards in Brunei — Topps, Panini, Match Attax & local meetups.',
    start_url: '/',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#09090b',
    icons: [
      {
        src: '/icon.png?v=6',
        sizes: '256x256',
        type: 'image/png',
      },
    ],
  };
}
