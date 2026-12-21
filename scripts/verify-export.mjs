import { promises as fs } from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import matter from 'gray-matter'
import { allBlogs, allResumes, allAuthors } from '../.contentlayer/generated/index.mjs'

assert.ok(allBlogs.length > 0)
assert.equal(allResumes.length, 0)
assert.equal(allAuthors.length, 1)

// Compare against the sources, so a draft that slips into the build is caught.
const drafts = []
for (const file of await fs.readdir('data/blog')) {
  if (!file.endsWith('.mdx')) continue
  const { data } = matter(await fs.readFile(path.join('data/blog', file), 'utf8'))
  if (data.draft !== false) drafts.push({ slug: file.replace(/\.mdx$/, ''), title: data.title })
}
const files = await fs.readdir('out', { recursive: true })
for (const file of files) {
  const relative = file.replaceAll(path.sep, '/')
  assert.ok(!/^(library|lab|api|tags|resume|projects)(\/|\.|$)/.test(relative), relative)
  assert.ok(!/^(search\.json|static\/files\/)/.test(relative), relative)
  if (!(await fs.stat(path.join('out', file))).isFile()) continue
  if (/\.(html|txt|json|js|xml)$/.test(file)) {
    const text = await fs.readFile(path.join('out', file), 'utf8')
    assert.doesNotMatch(text, /PRIVATE_ARCHIVE_SENTINEL|CONTAINER_FIXTURE/)
    for (const draft of drafts)
      assert.ok(!text.includes(draft.slug) && !text.includes(draft.title), `${draft.slug}: ${file}`)
  }
}
assert.match(await fs.readFile('out/about.html', 'utf8'), /Jiwon Jeong/)
const sitemap = await fs.readFile('out/sitemap.xml', 'utf8')
const feed = await fs.readFile('out/feed.xml', 'utf8')
for (const post of allBlogs) {
  const html = await fs.readFile(`out/blog/${post.slug}.html`, 'utf8')
  assert.ok(sitemap.includes(`/blog/${post.slug}<`), post.slug)
  assert.ok(feed.includes(`/blog/${post.slug}<`), post.slug)
  for (const [image] of html.matchAll(/\/static\/posts\/[\w.-]+/g)) await fs.stat(`out${image}`)
}
await fs.stat('out/404.html') // Pages must use a 404 rather than an SPA fallback.
assert.match(await fs.readFile('out/_redirects', 'utf8'), /^\/ \/about 302/m)
console.log('public export: about and published posts only, no drafts, resume or private data')
