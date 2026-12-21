import { MetadataRoute } from 'next'
import { allBlogs } from 'contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'
import { isPrivate } from '../lib/profile'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPrivate) return []
  const siteUrl = siteMetadata.siteUrl

  const blogRoutes = allBlogs.map((post) => ({
    url: `${siteUrl}/${post.path}`,
    lastModified: post.lastmod || post.date,
  }))

  const routes = ['', 'about', 'blog'].map((route) => ({
    url: `${siteUrl}/${route}`,
    lastModified: new Date().toISOString().split('T')[0],
  }))

  return [...routes, ...blogRoutes]
}
