import { expect, test } from '@playwright/test';

const pages = [
	'/',
	'/missions/edf-migration-php-85/',
	'/missions/france-competences-wordpress/',
	'/missions/dgac-symfony/'
];

test('réserve le serveur aux fichiers du build public', async ({ request }) => {
	const privatePaths = [
		'/.env',
		'/.git/config',
		'/.github/workflows/ci.yml',
		'/package.json',
		'/package-lock.json',
		'/src/lib/cv.ts'
	];
	for (const path of privatePaths) {
		const response = await request.get(path, { maxRedirects: 0 });
		expect(response.status(), path).toBe(404);
	}
});

test('charge les ressources du site en local et utilise HTTPS pour les liens externes', async ({
	page,
	baseURL
}) => {
	if (!baseURL) throw new Error('URL du serveur de test manquante.');
	const origin = new URL(baseURL).origin;
	const externalRequests = new Set<string>();
	await page.route(
		(url) => (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== origin,
		async (route) => {
			externalRequests.add(route.request().url());
			await route.abort();
		}
	);

	for (const path of pages) {
		await page.goto(path);
		await page.evaluate(() => document.fonts.ready.then(() => undefined));
		const links = await page.locator('a[href]').evaluateAll((anchors) =>
			anchors.map((anchor) => ({
				url: (anchor as HTMLAnchorElement).href,
				download: anchor.hasAttribute('download')
			}))
		);
		for (const link of links) {
			const url = new URL(link.url);
			const sameOrigin = url.origin === origin;
			expect(sameOrigin || url.protocol === 'https:', link.url).toBe(true);
			if (link.download) expect(sameOrigin, link.url).toBe(true);
		}
	}

	expect([...externalRequests]).toEqual([]);
});
