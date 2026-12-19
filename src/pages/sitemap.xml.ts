import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

const SITE_URL = 'https://mikeyshaw.work';

interface SitemapEntry {
	path: string;
	lastmod: string;
	changefreq: 'weekly' | 'monthly';
	priority: string;
}

const STATIC_ROUTES: Omit<SitemapEntry, 'lastmod'>[] = [
	{ path: '/', changefreq: 'weekly', priority: '1.0' },
	{ path: '/fractional', changefreq: 'weekly', priority: '0.95' },
	{ path: '/blog', changefreq: 'weekly', priority: '0.9' },
	{ path: '/starter-kit', changefreq: 'monthly', priority: '0.8' },
	{ path: '/assessment', changefreq: 'monthly', priority: '0.8' },
	{ path: '/fleet', changefreq: 'monthly', priority: '0.75' },
	{ path: '/resume', changefreq: 'monthly', priority: '0.75' },
];

export const GET: APIRoute = async () => {
	const today = new Date().toISOString().split('T')[0];
	const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
	);

	const staticEntries: SitemapEntry[] = STATIC_ROUTES.map((route) => ({
		...route,
		lastmod:
			route.path === '/blog' && posts[0]
				? (posts[0].data.updatedDate ?? posts[0].data.pubDate).toISOString().split('T')[0]
				: today,
	}));

	const postEntries: SitemapEntry[] = posts.map((post) => ({
		path: `/blog/${post.slug}`,
		lastmod: (post.data.updatedDate ?? post.data.pubDate).toISOString().split('T')[0],
		changefreq: 'monthly',
		priority: '0.8',
	}));

	const urls = [...staticEntries, ...postEntries]
		.map(
			({ path, lastmod, changefreq, priority }) => `  <url>
    <loc>${new URL(path, SITE_URL).href}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(xml, {
		status: 200,
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
