import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'InternLink',
    short_name: 'InternLink',
    description: 'Connect students with their dream internships.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      {
        src: '/assets/internlink.png',
        sizes: '192x192',
        type: 'image/png',
      },
       {
        src: '/assets/internlink.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
