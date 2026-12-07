import { decisions } from '../../lib/cv.js';
import { canonicalUrl } from '../../lib/seo.js';

export const prerender = true;

export function GET() {
	const paths = ['/', ...decisions.map(({ path }) => path)];
	const urls = paths.map((path) => `  <url><loc>${canonicalUrl(path)}</loc></url>`).join('\n');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
}
