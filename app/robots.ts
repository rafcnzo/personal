import type { MetadataRoute } from 'next'

// Repo ini hanya berisi panel admin: tidak ada halaman yang boleh diindeks
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } }
}
