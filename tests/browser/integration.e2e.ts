import { expect, test } from '@playwright/test';

const missions = [
	{
		path: '/missions/edf-migration-php-85/',
		title: 'Préparer une migration vers PHP 8.5'
	},
	{
		path: '/missions/france-competences-wordpress/',
		title: 'Faire évoluer trois sites WordPress'
	},
	{
		path: '/missions/dgac-symfony/',
		title: 'Faire évoluer des applications métier Symfony'
	}
];

test.use({ javaScriptEnabled: false });

test('sert les pages pré-rendues et leurs ressources communes sans JavaScript', async ({
	page,
	request
}) => {
	const home = await page.goto('/');
	expect(home?.status()).toBe(200);
	expect(home?.headers()['content-type']).toMatch(/^text\/html\b/);
	const homeUrl = new URL(page.url());
	const navigationPaths = await page
		.locator('main a[href]')
		.evaluateAll((anchors) =>
			anchors.map((anchor) => (anchor as HTMLAnchorElement).pathname.replace(/\/$/, ''))
		);
	expect(navigationPaths).toEqual(
		expect.arrayContaining(missions.map(({ path }) => path.replace(/\/$/, '')))
	);

	const stylesheet = page.locator('head link[rel="stylesheet"]');
	const icon = page.locator('head link[rel="icon"]');
	const stylesheetUrl = await stylesheet.evaluate((link) => (link as HTMLLinkElement).href);
	const iconUrl = await icon.evaluate((link) => (link as HTMLLinkElement).href);
	for (const [url, type] of [
		[stylesheetUrl, /^text\/css\b/],
		[iconUrl, /^image\/png\b/]
	] as const) {
		expect(new URL(url).origin).toBe(homeUrl.origin);
		const resource = await request.get(url);
		expect(resource.status()).toBe(200);
		expect(resource.headers()['content-type']).toMatch(type);
	}

	for (const { path, title } of missions) {
		await test.step(path, async () => {
			const response = await page.goto(path);
			expect(response?.status()).toBe(200);
			expect(response?.headers()['content-type']).toMatch(/^text\/html\b/);
			await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
			expect(await stylesheet.evaluate((link) => (link as HTMLLinkElement).href)).toBe(
				stylesheetUrl
			);
			expect(await icon.evaluate((link) => (link as HTMLLinkElement).href)).toBe(iconUrl);
			const homeHref = await page
				.getByRole('link', { name: 'Carnet d’architecture' })
				.getAttribute('href');
			expect(new URL(homeHref ?? '', page.url()).href).toBe(homeUrl.href);
		});
	}
});

test('renvoie un statut 404 pour une route inconnue et livre une page de secours', async ({
	page,
	request
}) => {
	const missing = await request.get('/missions/mission-inexistante/');
	expect(missing.status()).toBe(404);

	await page.goto('/404.html');
	await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
	await expect(
		page.getByRole('link', { name: 'Revenir au Carnet d’architecture' })
	).toHaveAttribute('href', '/');
});
