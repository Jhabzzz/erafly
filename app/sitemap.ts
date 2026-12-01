import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://erafly.vercel.app/' }, { url: 'https://erafly.vercel.app/about' }];
}
