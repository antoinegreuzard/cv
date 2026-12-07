import { siteOrigin } from '../../lib/seo.js';

export const prerender = true;

export function GET() {
	return new Response(`User-agent: *\nDisallow:\nSitemap: ${siteOrigin}/sitemap.xml\n`, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
